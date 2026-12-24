import { useEffect, useState, type FormEvent } from 'react'
import {
  CheckCircle2,
  History,
  KeyRound,
  Lock,
  ShieldCheck,
  Trash2,
} from 'lucide-react'
import { getSupabaseClient } from '../../lib/supabase'
import type { AdminAuditLog } from '../../types/database'

interface AdminSecurityPanelProps {
  auditLogs: AdminAuditLog[]
  onError: (msg: string | null) => void
}

interface TotpFactor {
  id: string
  friendly_name?: string
  status: string
}

export function AdminSecurityPanel({
  auditLogs,
  onError,
}: AdminSecurityPanelProps) {
  const [factors, setFactors] = useState<TotpFactor[]>([])
  const [aal, setAal] = useState<{ currentLevel: string | null; nextLevel: string | null }>({
    currentLevel: null,
    nextLevel: null,
  })
  const [enrolling, setEnrolling] = useState(false)
  const [enrollData, setEnrollData] = useState<{
    id: string
    qr_code: string
    secret: string
  } | null>(null)
  const [verifyCode, setVerifyCode] = useState('')
  const [busy, setBusy] = useState(false)
  const [successMsg, setSuccessMsg] = useState<string | null>(null)

  const refreshMfa = async () => {
    const supabase = getSupabaseClient()
    const [{ data: fData }, { data: aalData }] = await Promise.all([
      supabase.auth.mfa.listFactors(),
      supabase.auth.mfa.getAuthenticatorAssuranceLevel(),
    ])
    setFactors((fData?.totp ?? []) as TotpFactor[])
    setAal({
      currentLevel: aalData?.currentLevel ?? null,
      nextLevel: aalData?.nextLevel ?? null,
    })
  }

  useEffect(() => {
    void Promise.resolve().then(() => refreshMfa().catch(() => {}))
  }, [])

  const handleStartEnroll = async () => {
    setEnrolling(true)
    setSuccessMsg(null)
    onError(null)
    try {
      const supabase = getSupabaseClient()
      const { data, error } = await supabase.auth.mfa.enroll({
        factorType: 'totp',
        friendlyName: 'NEETORA Admin Authenticator',
      })
      if (error) throw error
      setEnrollData({
        id: data.id,
        qr_code: data.totp.qr_code,
        secret: data.totp.secret,
      })
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Could not start 2FA setup.')
    } finally {
      setEnrolling(false)
    }
  }

  const handleConfirmEnroll = async (e: FormEvent) => {
    e.preventDefault()
    if (!enrollData || verifyCode.trim().length !== 6) return
    setBusy(true)
    onError(null)
    try {
      const supabase = getSupabaseClient()
      const { error } = await supabase.auth.mfa.challengeAndVerify({
        factorId: enrollData.id,
        code: verifyCode.trim(),
      })
      if (error) throw error
      setEnrollData(null)
      setVerifyCode('')
      setSuccessMsg('2FA Authenticator enabled! Future admin sessions require AAL2.')
      await refreshMfa()
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Invalid 6-digit code.')
    } finally {
      setBusy(false)
    }
  }

  const handleUnenroll = async (factorId: string) => {
    if (!window.confirm('Disable this 2FA factor?')) return
    setBusy(true)
    onError(null)
    try {
      const supabase = getSupabaseClient()
      const { error } = await supabase.auth.mfa.unenroll({ factorId })
      if (error) throw error
      await refreshMfa()
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Failed to disable 2FA.')
    } finally {
      setBusy(false)
    }
  }

  const verifiedFactors = factors.filter((f) => f.status === 'verified')

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      {/* Left: 2FA + Security Hardening Checklist */}
      <div className="space-y-5 lg:col-span-5">
        <div className="rounded-3xl border border-black/[0.06] bg-white/90 p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900/80">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <KeyRound className="h-4.5 w-4.5 text-teal-600" />
              <h2 className="text-sm font-bold text-[#111111] dark:text-slate-50">
                Admin 2FA (TOTP Authenticator)
              </h2>
            </div>
            <span className="rounded-full bg-teal-50 px-2.5 py-0.5 text-[10px] font-semibold uppercase text-teal-700 dark:bg-teal-950/60 dark:text-teal-300">
              {aal.currentLevel ?? 'aal1'}
            </span>
          </div>

          <p className="mt-2 text-xs text-[#6b7280] dark:text-slate-400">
            Protects your Admin Portal even if your password leaks. Scan the QR in Google Authenticator or Authy.
          </p>

          {successMsg && (
            <p className="mt-3 rounded-xl bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
              {successMsg}
            </p>
          )}

          {verifiedFactors.length > 0 ? (
            <div className="mt-4 space-y-2">
              {verifiedFactors.map((f) => (
                <div
                  key={f.id}
                  className="flex items-center justify-between rounded-2xl border border-emerald-200/70 bg-emerald-50/60 px-3.5 py-2.5 dark:border-emerald-900/50 dark:bg-emerald-950/30"
                >
                  <div className="flex items-center gap-2 text-xs font-semibold text-emerald-800 dark:text-emerald-300">
                    <CheckCircle2 className="h-4 w-4" />
                    <span>{f.friendly_name || 'Authenticator App'} (Active)</span>
                  </div>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => handleUnenroll(f.id)}
                    className="cursor-pointer rounded-full p-1 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/50"
                    aria-label="Remove 2FA factor"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          ) : enrollData ? (
            <form onSubmit={handleConfirmEnroll} className="mt-4 space-y-3">
              <div className="flex flex-col items-center rounded-2xl bg-white p-3">
                <img
                  src={enrollData.qr_code}
                  alt="Scan 2FA QR code"
                  loading="lazy"
                  decoding="async"
                  className="h-40 w-40"
                />
                <p className="mt-2 break-all text-center font-mono text-[10px] text-[#52525b]">
                  Secret: {enrollData.secret}
                </p>
              </div>
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                required
                value={verifyCode}
                onChange={(e) => setVerifyCode(e.target.value.replace(/\D/g, ''))}
                placeholder="Enter 6-digit code"
                className="w-full rounded-xl border border-black/10 bg-[#f8f9fa] px-3 py-2 text-center font-mono text-sm tracking-[0.3em] dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
              <button
                type="submit"
                disabled={busy || verifyCode.length !== 6}
                className="w-full cursor-pointer rounded-full bg-[#111111] px-4 py-2 text-xs font-semibold text-white disabled:opacity-50 dark:bg-teal-600"
              >
                {busy ? 'Verifying...' : 'Verify & Activate 2FA'}
              </button>
            </form>
          ) : (
            <button
              type="button"
              disabled={enrolling}
              onClick={handleStartEnroll}
              className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#111111] px-4 py-2 text-xs font-semibold text-white hover:bg-black/85 disabled:opacity-50 dark:bg-teal-600"
            >
              <Lock className="h-3.5 w-3.5" />
              {enrolling ? 'Generating QR...' : 'Enable 2FA Authenticator'}
            </button>
          )}
        </div>

        {/* Security Architecture Status */}
        <div className="rounded-3xl border border-black/[0.06] bg-white/90 p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900/80">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4.5 w-4.5 text-teal-600" />
            <h3 className="text-sm font-bold text-[#111111] dark:text-slate-50">
              Active Security Controls
            </h3>
          </div>
          <ul className="mt-3 space-y-2 text-xs text-[#52525b] dark:text-slate-300">
            <li className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
              <span>
                <strong>Mass Assignment Blocked:</strong> Strict allow-list payloads + DB trigger{' '}
                <code>prevent_student_role_escalation</code>.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
              <span>
                <strong>Server-Side Route &amp; RLS Guard:</strong> Direct <code>/admin</code> URL
                access blocked by <code>AdminGuard</code> + Supabase <code>is_admin()</code>.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
              <span>
                <strong>No Default Credentials:</strong> Managed via Supabase Auth + 6-digit OTP +
                optional TOTP 2FA.
              </span>
            </li>
          </ul>
        </div>
      </div>

      {/* Right: Audit Logs */}
      <div className="rounded-3xl border border-black/[0.06] bg-white/90 p-5 shadow-xs lg:col-span-7 dark:border-slate-800 dark:bg-slate-900/80">
        <div className="flex items-center gap-2">
          <History className="h-4.5 w-4.5 text-teal-600" />
          <h2 className="text-sm font-bold text-[#111111] dark:text-slate-50">
            Admin Audit Trail ({auditLogs.length})
          </h2>
        </div>
        <p className="mt-1 text-xs text-[#6b7280] dark:text-slate-400">
          Every role change, PYQ publish/delete, and report moderation action is recorded here.
        </p>

        {auditLogs.length === 0 ? (
          <p className="mt-4 rounded-2xl bg-[#f8f9fa] p-6 text-center text-xs text-[#6b7280] dark:bg-slate-950/60 dark:text-slate-400">
            No audit events recorded yet. Run <code>supabase/admin_security.sql</code> in Supabase SQL Editor if you haven&apos;t yet.
          </p>
        ) : (
          <div className="mt-4 space-y-2">
            {auditLogs.map((log) => (
              <div
                key={log.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-black/[0.05] bg-[#f8f9fa] px-3.5 py-2.5 text-xs dark:border-slate-800 dark:bg-slate-950/60"
              >
                <div>
                  <span className="font-mono text-[11px] font-semibold text-teal-700 dark:text-teal-300">
                    {log.action}
                  </span>
                  <span className="mx-1.5 text-[#9ca3af]">·</span>
                  <span className="text-[#52525b] dark:text-slate-300">
                    {log.target_type} {log.target_id ? `(${log.target_id.slice(0, 8)}...)` : ''}
                  </span>
                </div>
                <span className="text-[10px] text-[#6b7280] dark:text-slate-400">
                  {new Date(log.created_at).toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
