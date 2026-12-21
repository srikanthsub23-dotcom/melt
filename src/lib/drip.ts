/** One run of liquid: centre x, half-width, length below the edge. */
export type Run = [x: number, half: number, len: number]
export type DripSpec = { w: number; edge: number; runs: Run[] }

/**
 * Draws a dripping edge from hand-placed runs. Between runs the edge lifts in a
 * shallow arch; each run leaves it in one smooth curve, thins on the way down
 * and gathers in a slightly heavier tip.
 * `p` is how far the liquid has travelled, 0 to 1.
 */
export function drip({ w, edge, runs }: DripSpec, p = 1) {
  const n = (v: number) => v.toFixed(1)
  const top = edge * 0.82
  const rows = [...runs].sort((a, b) => b[0] - a[0])
  // how far each shoulder reaches along the edge, sharing the gap with its neighbour
  const reach = (h: number, gap: number) => Math.max(1, Math.min(h * 2.2, gap * 0.34))
  let d = `M0 -2H${w}V${n(top)}`
  let from = w, wall = w                 // where the edge resumes, and the last run's near side
  // the arch between two shoulders; returns its slope so the next curve can carry on from it
  const arch = (to: number) => {
    const g = from - to, rise = Math.min(edge * 0.34, g * 0.16)
    d += `C${n(from - g * 0.3)} ${n(top - rise)} ${n(to + g * 0.3)} ${n(top - rise)} ${n(to)} ${n(top)}`
    return rise / (g * 0.3)
  }
  rows.forEach(([x, h, full], i) => {
    const tip = h * 0.84, neck = tip * (full > 3 * h ? 0.9 : 0.97)
    // never shorter than its own tip, or the neck would fold back through the edge
    const least = top + tip * 3
    const len = least + Math.max(0, edge + full - least) * (0.18 + 0.82 * p)
    const mid = top + (len - top) * 0.52, pull = (mid - top) * 0.62, swell = (len - tip - mid) * 0.5
    const right = x + h + reach(h, wall - x - h), s1 = arch(right)
    const f1 = (right - x - neck) * 0.5
    d += `C${n(right - f1)} ${n(top + f1 * s1)} ${n(x + neck)} ${n(mid - pull)} ${n(x + neck)} ${n(mid)}`
    d += `C${n(x + neck)} ${n(mid + swell)} ${n(x + tip)} ${n(len - tip - swell)} ${n(x + tip)} ${n(len - tip)}`
    d += `A${n(tip)} ${n(tip)} 0 0 1 ${n(x - tip)} ${n(len - tip)}`
    d += `C${n(x - tip)} ${n(len - tip - swell)} ${n(x - neck)} ${n(mid + swell)} ${n(x - neck)} ${n(mid)}`
    const next = rows[i + 1], left = x - h - reach(h, x - h - (next ? next[0] + next[1] : 0))
    const to = next ? next[0] + next[1] + reach(next[1], x - h - next[0] - next[1]) : 0
    const g = left - to, s2 = Math.min(edge * 0.34, g * 0.16) / (g * 0.3), f2 = (x - neck - left) * 0.5
    d += `C${n(x - neck)} ${n(mid - pull)} ${n(left + f2)} ${n(top + f2 * s2)} ${n(left)} ${n(top)}`
    from = left; wall = x - h
  })
  arch(0)
  return d + 'Z'
}
