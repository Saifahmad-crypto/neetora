import { motion, useReducedMotion } from 'framer-motion'
import { useState } from 'react'

export interface FanOutUser {
  id: string
  name: string
  subtitle?: string
  isMe?: boolean
}

interface AvatarFanOutProps {
  users: FanOutUser[]
  maxVisible?: number
}

const AVATAR_PALETTE = [
  'bg-[#087F70] text-white',
  'bg-[#0F766E] text-white',
  'bg-[#F28C28] text-white',
  'bg-[#20A889] text-white',
  'bg-[#334155] text-white',
]

function getInitials(name: string): string {
  const clean = name.replace(/\s*\(You\)\s*/i, '').trim()
  if (!clean) return 'N'
  const parts = clean.split(/\s+/)
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
  }
  return clean.slice(0, 2).toUpperCase()
}

export function AvatarFanOut({ users, maxVisible = 5 }: AvatarFanOutProps) {
  const prefersReducedMotion = useReducedMotion()
  const [expanded, setExpanded] = useState(false)
  const [hoveredId, setHoveredId] = useState<string | null>(null)

  const visible = users.slice(0, maxVisible)
  const extraCount = Math.max(0, users.length - visible.length)

  if (visible.length === 0) return null

  return (
    <div
      className="relative inline-flex items-center"
      onMouseEnter={() => setExpanded(true)}
      onMouseLeave={() => {
        setExpanded(false)
        setHoveredId(null)
      }}
      onFocus={() => setExpanded(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setExpanded(false)
          setHoveredId(null)
        }
      }}
    >
      <div
        role="group"
        aria-label={`Active NEETORA users (${users.length})`}
        onClick={() => setExpanded((prev) => !prev)}
        className="flex cursor-pointer items-center py-1"
      >
        {visible.map((u, idx) => {
          const isHovered = hoveredId === u.id
          const mid = (visible.length - 1) / 2
          const fanAngle = (idx - mid) * 3.5

          return (
            <motion.div
              key={u.id}
              onMouseEnter={() => setHoveredId(u.id)}
              animate={
                prefersReducedMotion
                  ? undefined
                  : {
                      marginLeft: idx === 0 ? 0 : expanded ? 6 : -10,
                      y: isHovered ? -4 : expanded ? -1 : 0,
                      rotate: expanded ? fanAngle : 0,
                      scale: isHovered ? 1.12 : 1,
                    }
              }
              transition={{ type: 'spring', stiffness: 420, damping: 28 }}
              style={{
                marginLeft: idx === 0 ? 0 : -10,
                zIndex: isHovered ? 20 : visible.length - idx,
              }}
              title={u.subtitle ? `${u.name} · ${u.subtitle}` : u.name}
              className={`relative flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ring-2 ring-white select-none dark:ring-[#19221E] ${
                u.isMe
                  ? 'bg-[#087F70] text-white'
                  : AVATAR_PALETTE[idx % AVATAR_PALETTE.length]
              }`}
            >
              {getInitials(u.name)}
              {isHovered && (
                <span className="pointer-events-none absolute -top-7 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md bg-[#171B1A] px-2 py-0.5 text-[10px] font-semibold text-white shadow-sm dark:bg-slate-800">
                  {u.name}
                </span>
              )}
            </motion.div>
          )
        })}

        {extraCount > 0 && (
          <motion.span
            animate={
              prefersReducedMotion
                ? undefined
                : { marginLeft: expanded ? 6 : -10 }
            }
            transition={{ type: 'spring', stiffness: 420, damping: 28 }}
            style={{ marginLeft: -10, zIndex: 0 }}
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#E3E9E5] text-[10px] font-bold text-[#171B1A] ring-2 ring-white dark:bg-[#222D27] dark:text-slate-200 dark:ring-[#19221E]"
          >
            +{extraCount}
          </motion.span>
        )}
      </div>
    </div>
  )
}
