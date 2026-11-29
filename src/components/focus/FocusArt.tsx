import { motion, useReducedMotion } from 'motion/react'
import { useId } from 'react'
import { Bee } from './Bee'

const PETALS = 16

/**
 * The running timer: a flower whose petals fill with nectar as time passes,
 * ringed by a honey track. The bee sits on the leading edge of the track.
 */
export function FlowerRing({ progress, running, size = 300, children }: { progress: number; running: boolean; size?: number; children?: React.ReactNode }) {
  const reduce = useReducedMotion()
  const p = Math.min(1, Math.max(0, progress))
  const R = 135 // track radius in a 300 box
  const C = 2 * Math.PI * R
  const angle = p * 360 - 90
  const rad = (angle * Math.PI) / 180
  const bx = 150 + R * Math.cos(rad)
  const by = 150 + R * Math.sin(rad)
  const heading = (((angle + 90) % 360) + 360) % 360

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg viewBox="0 0 300 300" className="size-full" aria-hidden>
        {/* track */}
        <circle cx="150" cy="150" r={R} fill="none" stroke="var(--comb-strong)" strokeWidth="18" />
        <circle
          cx="150"
          cy="150"
          r={R}
          fill="none"
          stroke="var(--honey)"
          strokeWidth="18"
          strokeLinecap="round"
          strokeDasharray={C}
          strokeDashoffset={C * (1 - p)}
          transform="rotate(-90 150 150)"
        />
        {/* petals: each one fills once the timer passes it */}
        {Array.from({ length: PETALS }, (_, i) => {
          const a = (360 / PETALS) * i
          const filled = p >= (i + 1) / PETALS
          return (
            <ellipse
              key={i}
              cx="150"
              cy="54"
              rx="11"
              ry="24"
              transform={`rotate(${a} 150 150)`}
              fill={filled ? 'var(--honey)' : 'var(--wax)'}
              stroke="var(--propolis)"
              strokeWidth="2"
              style={{ transition: 'fill 600ms ease' }}
            />
          )
        })}
        <circle cx="150" cy="150" r="74" fill="var(--wax)" stroke="var(--propolis)" strokeWidth="2" />
      </svg>

      {/* the bee rides the tip of the progress track */}
      <motion.div
        className="absolute"
        style={{
          left: `${(bx / 300) * 100}%`,
          top: `${(by / 300) * 100}%`,
          translateX: '-50%',
          translateY: '-50%',
        }}
        animate={running && !reduce ? { y: [0, -4, 0] } : { y: 0 }}
        transition={running && !reduce ? { duration: 0.6, repeat: Infinity, ease: 'easeInOut' } : undefined}
      >
        {/* face along the track, but never fly upside down */}
        <div style={{ transform: `rotate(${heading}deg)${heading > 90 && heading < 270 ? ' scaleY(-1)' : ''}` }}>
          <Bee size={size * 0.2} />
        </div>
      </motion.div>

      <div className="absolute inset-0 flex flex-col items-center justify-center">{children}</div>
    </div>
  )
}

/** Honey jar that fills to the daily goal. */
export function HoneyJar({ pct, size = 64 }: { pct: number; size?: number }) {
  const clip = `jar${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`
  const level = 58 - (Math.min(100, pct) / 100) * 40
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden>
      <clipPath id={clip}>
        <path d="M14 22c0-3 2-5 5-5h26c3 0 5 2 5 5v31c0 3-2 5-5 5H19c-3 0-5-2-5-5Z" />
      </clipPath>
      <rect x="18" y="8" width="28" height="9" rx="2.5" fill="var(--propolis)" />
      <path d="M14 22c0-3 2-5 5-5h26c3 0 5 2 5 5v31c0 3-2 5-5 5H19c-3 0-5-2-5-5Z" fill="var(--wax)" />
      <g clipPath={`url(#${clip})`}>
        <rect x="10" y={level} width="44" height="60" fill="var(--honey)" style={{ transition: 'y 800ms ease' }} />
      </g>
      <path d="M14 22c0-3 2-5 5-5h26c3 0 5 2 5 5v31c0 3-2 5-5 5H19c-3 0-5-2-5-5Z" fill="none" stroke="var(--propolis)" strokeWidth="2.5" />
      <path d="M32 31l6 3.5v7L32 45l-6-3.5v-7Z" fill="none" stroke="var(--propolis)" strokeWidth="2" strokeLinejoin="round" />
    </svg>
  )
}
