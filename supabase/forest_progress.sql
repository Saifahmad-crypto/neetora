-- NEETORA Daily-Goal "Forest" Progress & Server-Side Question Counting
-- Run in Supabase Dashboard -> SQL Editor -> New Query

create table if not exists public.forest_progress (
  user_id uuid primary key references auth.users(id) on delete cascade,
  streak integer not null default 0,
  last_goal_date date,
  today_solved integer not null default 0,
  today_date date not null default current_date,
  plants jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

grant select, insert, update on public.forest_progress to authenticated;

alter table public.forest_progress enable row level security;

drop policy if exists "Users manage own forest_progress" on public.forest_progress;
create policy "Users manage own forest_progress"
  on public.forest_progress
  for all
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Internal server-side helper to advance forest progress from real DB attempts
create or replace function public.apply_forest_solve(
  p_user_id uuid,
  p_delta integer
)
returns public.forest_progress
language plpgsql
security definer
set search_path = public
as $$
declare
  v_row public.forest_progress;
  v_today date := current_date;
  v_plants jsonb;
  v_last jsonb;
  v_idx integer;
  v_stage text;
  v_wilted boolean;
  v_revived boolean;
  v_goal integer;
  v_next_key text;
  v_plant_keys text[] := array[
    'banyan', 'peepal', 'neem', 'tulsi', 'pea',
    'mustard', 'hibiscus', 'bryophyllum', 'mimosa', 'wheat'
  ];
begin
  if p_user_id is null or p_delta <= 0 then
    return null;
  end if;

  insert into public.forest_progress (user_id, today_date, plants)
  values (
    p_user_id,
    v_today,
    jsonb_build_array(
      jsonb_build_object(
        'id', gen_random_uuid()::text,
        'plantKey', 'banyan',
        'stage', 'seed',
        'wilted', false,
        'revivedOnce', false,
        'startedAt', now()::text
      )
    )
  )
  on conflict (user_id) do nothing;

  select * into v_row
  from public.forest_progress
  where user_id = p_user_id
  for update;

  v_plants := coalesce(v_row.plants, '[]'::jsonb);
  if jsonb_array_length(v_plants) = 0 then
    v_plants := jsonb_build_array(
      jsonb_build_object(
        'id', gen_random_uuid()::text,
        'plantKey', 'banyan',
        'stage', 'seed',
        'wilted', false,
        'revivedOnce', false,
        'startedAt', now()::text
      )
    );
  end if;

  -- Rollover day & check missed day wilt
  if v_row.today_date < v_today then
    v_row.today_solved := 0;
    v_row.today_date := v_today;
    v_idx := jsonb_array_length(v_plants) - 1;
    v_last := v_plants -> v_idx;

    if v_row.last_goal_date is not null and v_row.last_goal_date < (v_today - 1) then
      -- Missed a day: reset streak & wilt active non-tree plant
      v_row.streak := 0;
      if (v_last ->> 'stage') <> 'tree' and coalesce((v_last ->> 'wilted')::boolean, false) = false then
        v_last := jsonb_set(v_last, '{wilted}', 'true'::jsonb);
        v_plants := jsonb_set(v_plants, array[v_idx::text], v_last);
      end if;
    end if;

    -- If the last plant already became a tree on a previous day, start a new seed today
    if (v_last ->> 'stage') = 'tree' then
      v_next_key := v_plant_keys[(jsonb_array_length(v_plants) % 10) + 1];
      v_plants := v_plants || jsonb_build_array(
        jsonb_build_object(
          'id', gen_random_uuid()::text,
          'plantKey', v_next_key,
          'stage', 'seed',
          'wilted', false,
          'revivedOnce', false,
          'startedAt', now()::text
        )
      );
    end if;
  end if;

  v_row.today_solved := v_row.today_solved + p_delta;

  v_idx := jsonb_array_length(v_plants) - 1;
  v_last := v_plants -> v_idx;
  v_stage := coalesce(v_last ->> 'stage', 'seed');
  v_wilted := coalesce((v_last ->> 'wilted')::boolean, false);
  v_revived := coalesce((v_last ->> 'revivedOnce')::boolean, false);

  -- 2x goal (40) to revive a wilted plant (one revive allowed), otherwise 20
  v_goal := case when v_wilted and not v_revived then 40 else 20 end;

  if v_row.today_solved >= v_goal and (v_row.last_goal_date is null or v_row.last_goal_date < v_today) then
    if v_row.last_goal_date = (v_today - 1) then
      v_row.streak := v_row.streak + 1;
    else
      v_row.streak := greatest(1, v_row.streak + 1);
    end if;
    v_row.last_goal_date := v_today;

    if v_wilted and not v_revived then
      v_last := jsonb_set(v_last, '{wilted}', 'false'::jsonb);
      v_last := jsonb_set(v_last, '{revivedOnce}', 'true'::jsonb);
    end if;

    if v_stage = 'seed' then
      v_last := jsonb_set(v_last, '{stage}', '"sprout"'::jsonb);
    elsif v_stage = 'sprout' then
      v_last := jsonb_set(v_last, '{stage}', '"plant"'::jsonb);
    elsif v_stage = 'plant' then
      v_last := jsonb_set(v_last, '{stage}', '"tree"'::jsonb);
      v_last := jsonb_set(v_last, '{completedAt}', to_jsonb(now()::text));
    end if;

    v_plants := jsonb_set(v_plants, array[v_idx::text], v_last);
  end if;

  update public.forest_progress
  set
    streak = v_row.streak,
    last_goal_date = v_row.last_goal_date,
    today_solved = v_row.today_solved,
    today_date = v_row.today_date,
    plants = v_plants,
    updated_at = now()
  where user_id = p_user_id
  returning * into v_row;

  return v_row;
end;
$$;

-- Trigger 1: Count PYQ solves from practice_attempts (correct + wrong attempted)
create or replace function public.trg_practice_attempt_forest()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_attempted integer;
begin
  v_attempted := greatest(0, coalesce(new.correct_count, 0) + coalesce(new.wrong_count, 0));
  if v_attempted > 0 then
    perform public.apply_forest_solve(new.user_id, v_attempted);
  end if;
  return new;
end;
$$;

drop trigger if exists on_practice_attempt_forest on public.practice_attempts;
create trigger on_practice_attempt_forest
  after insert on public.practice_attempts
  for each row execute function public.trg_practice_attempt_forest();

-- Trigger 2: Count Mock exam answers on submission
create or replace function public.trg_exam_attempt_forest()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_count integer;
begin
  if old.status = 'in_progress' and new.status in ('submitted', 'verified') then
    select count(*) into v_count from jsonb_object_keys(coalesce(new.answers, '{}'::jsonb));
    if v_count > 0 then
      perform public.apply_forest_solve(new.user_id, v_count);
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists on_exam_attempt_forest on public.exam_attempts;
create trigger on_exam_attempt_forest
  after update on public.exam_attempts
  for each row execute function public.trg_exam_attempt_forest();

-- RPC: Read & roll over day state safely for current user
create or replace function public.get_my_forest()
returns public.forest_progress
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_row public.forest_progress;
begin
  if v_uid is null then
    raise exception 'Not authenticated';
  end if;
  -- Calling with 0 delta ensures row + day rollover check
  insert into public.forest_progress (user_id, today_date, plants)
  values (
    v_uid,
    current_date,
    jsonb_build_array(
      jsonb_build_object(
        'id', gen_random_uuid()::text,
        'plantKey', 'banyan',
        'stage', 'seed',
        'wilted', false,
        'revivedOnce', false,
        'startedAt', now()::text
      )
    )
  )
  on conflict (user_id) do nothing;

  select * into v_row from public.forest_progress where user_id = v_uid;
  return v_row;
end;
$$;

-- RPC: Merge guest progress on first login (keeps the higher streak/plants/solved)
create or replace function public.merge_guest_forest(
  p_guest_streak integer,
  p_guest_last_goal_date date,
  p_guest_today_solved integer,
  p_guest_plants jsonb
)
returns public.forest_progress
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_row public.forest_progress;
  v_guest_count integer := jsonb_array_length(coalesce(p_guest_plants, '[]'::jsonb));
  v_server_count integer;
begin
  if v_uid is null then
    raise exception 'Not authenticated';
  end if;

  select * into v_row from public.get_my_forest();
  v_server_count := jsonb_array_length(coalesce(v_row.plants, '[]'::jsonb));

  update public.forest_progress
  set
    streak = greatest(v_row.streak, greatest(0, coalesce(p_guest_streak, 0))),
    last_goal_date = case
      when p_guest_last_goal_date is null then v_row.last_goal_date
      when v_row.last_goal_date is null then p_guest_last_goal_date
      else greatest(v_row.last_goal_date, p_guest_last_goal_date)
    end,
    today_solved = greatest(v_row.today_solved, greatest(0, coalesce(p_guest_today_solved, 0))),
    plants = case
      when v_guest_count > v_server_count then p_guest_plants
      else v_row.plants
    end,
    updated_at = now()
  where user_id = v_uid
  returning * into v_row;

  return v_row;
end;
$$;

grant execute on function public.get_my_forest() to authenticated;
grant execute on function public.merge_guest_forest(integer, date, integer, jsonb) to authenticated;
