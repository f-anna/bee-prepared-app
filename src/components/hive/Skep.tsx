import { motion } from 'motion/react'
import { useId } from 'react'

/**
 * The semester hive as a skep (dome beehive). It fills with honey from the
 * bottom up as tasks get done, so it stays the same size however many tasks
 * the semester has. The per-task cells live on each subject's page.
 */

// stacked straw bands, top to bottom: [y, width]
const BANDS: [number, number][] = [
  [16, 96],
  [48, 148],
  [80, 176],
  [112, 172],
  [144, 132],
]
const BAND_H = 42
const TOP = BANDS[0][0]
const BOTTOM = BANDS[BANDS.length - 1][0] + BAND_H

function Bands({ id, fill, shade, stroke, shine }: { id: string; fill: string; shade: string; stroke: string; shine?: boolean }) {
  return (
    <>
      {BANDS.map(([y, w], i) => {
        const x = 100 - w / 2
        const r = BAND_H / 2
        const clip = `${id}-b${i}`
        return (
          <g key={y}>
            <clipPath id={clip}>
              <rect x={x} y={y} width={w} height={BAND_H} rx={r} />
            </clipPath>
            <rect x={x} y={y} width={w} height={BAND_H} rx={r} fill={fill} />
            {/* shadowed left side gives each band some volume */}
            <ellipse cx={x + w * 0.08} cy={y + r} rx={w * 0.24} ry={BAND_H} fill={shade} clipPath={`url(#${clip})`} />
            <rect x={x} y={y} width={w} height={BAND_H} rx={r} fill="none" stroke={stroke} strokeWidth={3} />
            {shine && <rect x={x + w - 52} y={y + 9} width={26} height={6} rx={3} fill="#fff" opacity={0.5} />}
          </g>
        )
      })}
    </>
  )
}

export function Skep({ pct, size = 120, label, className }: { pct: number; size?: number; label?: string; className?: string }) {
  const id = `skep${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`
  const p = Math.max(0, Math.min(100, pct)) / 100
  const level = BOTTOM - p * (BOTTOM - TOP)

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 200 200"
      className={className}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <clipPath id={id}>
        <motion.rect
          x="0"
          width="200"
          height="200"
          initial={false}
          animate={{ y: level }}
          transition={{ duration: 1, ease: [0.3, 0.7, 0.2, 1] }}
        />
      </clipPath>

      {/* empty wax */}
      <Bands id={`${id}e`} fill="var(--comb-strong)" shade="var(--line)" stroke="var(--line)" />

      {/* honey, clipped to the fill level */}
      <g clipPath={`url(#${id})`}>
        <Bands id={`${id}h`} fill="var(--honey)" shade="var(--honey-deep)" stroke="var(--honey-deep)" shine />
      </g>

      {/* entrance */}
      <ellipse cx="110" cy="124" rx="21" ry="26" fill="#5a3410" />
      <ellipse cx="105" cy="124" rx="16" ry="24" fill="#2a1606" />
    </svg>
  )
}
