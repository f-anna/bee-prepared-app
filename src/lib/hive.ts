/**
 * Honeycomb layout on a pointy-top hex grid (axial coordinates).
 * Every subject becomes a compact cluster ("block"); every task a cell.
 */

export interface Axial {
  q: number
  r: number
}

const DIRS: Axial[] = [
  { q: 1, r: 0 },
  { q: 1, r: -1 },
  { q: 0, r: -1 },
  { q: -1, r: 0 },
  { q: -1, r: 1 },
  { q: 0, r: 1 },
]

const key = (a: Axial) => `${a.q},${a.r}`
const add = (a: Axial, b: Axial): Axial => ({ q: a.q + b.q, r: a.r + b.r })
const scale = (a: Axial, k: number): Axial => ({ q: a.q * k, r: a.r * k })

/** Cells in spiral order around a center: center, ring 1, ring 2, ... */
export function spiral(center: Axial, count: number): Axial[] {
  const out: Axial[] = [center]
  for (let radius = 1; out.length < count; radius++) {
    let cur = add(center, scale(DIRS[4], radius))
    for (let side = 0; side < 6 && out.length < count; side++) {
      for (let step = 0; step < radius && out.length < count; step++) {
        out.push(cur)
        cur = add(cur, DIRS[side])
      }
    }
  }
  return out.slice(0, count)
}

export interface Placed<T> {
  group: T
  cells: Axial[]
}

/** Hex distance from the origin. */
const dist = (a: Axial) => (Math.abs(a.q) + Math.abs(a.r) + Math.abs(a.q + a.r)) / 2

/**
 * Greedy packing: each cluster takes the free, touching spot that keeps
 * the whole comb as round and compact as possible.
 */
export function packClusters<T>(groups: { group: T; size: number }[]): { placed: Placed<T>[]; wax: Axial[] } {
  const used = new Set<string>()
  const candidates = spiral({ q: 0, r: 0 }, 400)
  const placed: Placed<T>[] = []

  for (const g of groups) {
    const n = Math.max(1, g.size)
    let best: Axial[] | null = null
    let bestScore = Infinity
    for (const c of candidates) {
      const cells = spiral(c, n)
      if (cells.some((a) => used.has(key(a)))) continue
      const touches = used.size === 0 || cells.some((a) => DIRS.some((d) => used.has(key(add(a, d)))))
      if (!touches) continue
      const score = Math.max(...cells.map(dist)) * 100 + cells.reduce((s, a) => s + dist(a), 0)
      if (score < bestScore) {
        bestScore = score
        best = cells
      }
    }
    if (best) {
      best.forEach((a) => used.add(key(a)))
      placed.push({ group: g.group, cells: best })
    }
  }

  // one ring of empty wax cells around the comb, for the hive silhouette
  const wax: Axial[] = []
  const waxKeys = new Set<string>()
  for (const k of used) {
    const [q, r] = k.split(',').map(Number)
    for (const d of DIRS) {
      const nb = add({ q, r }, d)
      const nk = key(nb)
      if (!used.has(nk) && !waxKeys.has(nk)) {
        waxKeys.add(nk)
        wax.push(nb)
      }
    }
  }
  return { placed, wax }
}

export const SQRT3 = Math.sqrt(3)

export function toPixel(a: Axial, size: number) {
  return { x: size * SQRT3 * (a.q + a.r / 2), y: size * 1.5 * a.r }
}

export function hexPoints(cx: number, cy: number, size: number) {
  const pts: string[] = []
  for (let i = 0; i < 6; i++) {
    const ang = (Math.PI / 180) * (60 * i - 30)
    pts.push(`${(cx + size * Math.cos(ang)).toFixed(2)},${(cy + size * Math.sin(ang)).toFixed(2)}`)
  }
  return pts.join(' ')
}
