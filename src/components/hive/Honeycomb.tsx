import { motion } from 'motion/react'
import { useId, useMemo } from 'react'
import type { MeadowColor } from '../../data/types'
import { hexPoints, packClusters, toPixel, type Axial } from '../../lib/hive'
import { meadow } from '../../lib/theme'

export interface HiveCell {
  id: string
  filled: boolean
  label: string
}

export interface HiveGroup {
  id: string
  name: string
  color: MeadowColor
  cells: HiveCell[]
}

interface Props {
  groups: HiveGroup[]
  /** px radius of one cell */
  cellSize?: number
  /** draw the surrounding empty wax cells */
  wax?: boolean
  onGroupClick?: (id: string) => void
  onCellClick?: (id: string) => void
  /** accessible name for the whole comb */
  label: string
  className?: string
  /** non-interactive, decorative rendering (e.g. inside a link card) */
  static?: boolean
}

/**
 * The hive: subjects are clusters, tasks are cells.
 * A finished task's cell fills with honey; the fill animates when it changes.
 */
export function Honeycomb({ groups, cellSize = 22, wax = true, onGroupClick, onCellClick, label, className, static: isStatic }: Props) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const layout = useMemo(
    () => packClusters(groups.map((g) => ({ group: g, size: g.cells.length }))),
    [groups],
  )

  const gap = 2.2
  const s = cellSize
  const all: Axial[] = [...layout.placed.flatMap((p) => p.cells), ...(wax ? layout.wax : [])]
  const pts = all.map((a) => toPixel(a, s))
  const pad = s + 4
  const minX = Math.min(...pts.map((p) => p.x)) - pad
  const maxX = Math.max(...pts.map((p) => p.x)) + pad
  const minY = Math.min(...pts.map((p) => p.y)) - pad
  const maxY = Math.max(...pts.map((p) => p.y)) + pad
  const inner = s - gap

  return (
    <svg
      viewBox={`${minX} ${minY} ${maxX - minX} ${maxY - minY}`}
      className={className}
      role={label ? (isStatic ? 'img' : 'group') : undefined}
      aria-label={label || undefined}
      aria-hidden={label ? undefined : true}
    >
      {wax &&
        layout.wax.map((a) => {
          const p = toPixel(a, s)
          return (
            <polygon
              key={`w${a.q},${a.r}`}
              points={hexPoints(p.x, p.y, inner)}
              fill="var(--comb)"
              stroke="var(--line)"
              strokeWidth={1.2}
              aria-hidden
            />
          )
        })}

      {layout.placed.map(({ group, cells }) => {
        const done = group.cells.filter((c) => c.filled).length
        const ink = meadow[group.color].ink
        const groupInteractive = !isStatic && !!onGroupClick
        return (
          <g
            key={group.id}
            role={groupInteractive ? 'link' : undefined}
            tabIndex={groupInteractive ? 0 : undefined}
            aria-label={groupInteractive ? `${group.name}: ${done} of ${group.cells.length} tasks done` : undefined}
            onClick={groupInteractive ? () => onGroupClick(group.id) : undefined}
            onKeyDown={
              groupInteractive
                ? (e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      onGroupClick(group.id)
                    }
                  }
                : undefined
            }
            className={groupInteractive ? 'cursor-pointer outline-none [&:focus-visible>polygon.rim]:stroke-[var(--propolis)] [&:focus-visible>polygon.rim]:[stroke-width:4]' : undefined}
          >
            {cells.map((a, i) => {
              const cell = group.cells[i]
              const p = toPixel(a, s)
              const clip = `${uid}-${group.id}-${i}`
              const top = p.y - inner
              const h = inner * 2
              const cellInteractive = !isStatic && !!onCellClick
              return (
                <g
                  key={cell.id}
                  role={cellInteractive ? 'button' : undefined}
                  tabIndex={cellInteractive ? 0 : undefined}
                  aria-label={cellInteractive ? `${cell.label}, ${cell.filled ? 'done' : 'not done'}` : undefined}
                  onClick={cellInteractive ? () => onCellClick(cell.id) : undefined}
                  onKeyDown={
                    cellInteractive
                      ? (e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault()
                            onCellClick(cell.id)
                          }
                        }
                      : undefined
                  }
                  className={cellInteractive ? 'cursor-pointer outline-none [&:focus-visible>polygon.rim]:stroke-[var(--propolis)] [&:focus-visible>polygon.rim]:[stroke-width:4]' : undefined}
                >
                  <clipPath id={clip}>
                    <polygon points={hexPoints(p.x, p.y, inner)} />
                  </clipPath>
                  <polygon points={hexPoints(p.x, p.y, inner)} fill="var(--comb-strong)" />
                  {/* honey: rises from the bottom of the cell */}
                  <g clipPath={`url(#${clip})`}>
                    <motion.rect
                      x={p.x - inner}
                      width={inner * 2}
                      height={h}
                      fill="var(--honey)"
                      initial={false}
                      animate={{ y: cell.filled ? top : top + h }}
                      transition={{ duration: 0.9, ease: [0.3, 0.7, 0.2, 1] }}
                    />
                    <motion.ellipse
                      cx={p.x - inner * 0.35}
                      rx={inner * 0.22}
                      ry={inner * 0.12}
                      fill="#fff"
                      initial={false}
                      animate={{ cy: cell.filled ? p.y - inner * 0.45 : top + h + inner, opacity: cell.filled ? 0.5 : 0 }}
                      transition={{ duration: 0.9, ease: [0.3, 0.7, 0.2, 1] }}
                    />
                  </g>
                  <polygon
                    className="rim"
                    points={hexPoints(p.x, p.y, inner)}
                    fill="none"
                    stroke={ink}
                    strokeWidth={2.6}
                    strokeLinejoin="round"
                  />
                </g>
              )
            })}
          </g>
        )
      })}
    </svg>
  )
}
