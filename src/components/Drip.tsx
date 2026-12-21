import { useRef } from 'react'
import { useGSAP } from '@gsap/react'
import { drip, type DripSpec } from '../lib/drip'
import { ScrollTrigger, reduced } from '../lib/motion'

type Props = {
  wide: DripSpec; tall: DripSpec; colour: string
  /** Paint the space around the drips instead, so whatever is behind becomes the liquid. */
  around?: boolean
  className?: string
}
export const depth = (s: DripSpec) => Math.max(...s.runs.map((r) => r[2])) + s.edge + 4
const outline = (s: DripSpec, p: number, around?: boolean) => (around ? `M-2 -2H${s.w + 2}V${depth(s) + 2}H-2Z` : '') + drip(s, p)

/** Hangs from the top of its parent, coloured as the section above it. */
export function Drip({ wide, tall, colour, around, className = 'top-[-1px]' }: Props) {
  const box = useRef<HTMLDivElement>(null)
  useGSAP(() => {
    if (reduced()) return
    const paths = [...box.current!.querySelectorAll<SVGPathElement>('[data-drip]')]
    const specs = [tall, wide]
    ScrollTrigger.create({
      trigger: box.current, start: 'top bottom', end: 'top 15%', scrub: 0.6,
      onUpdate: (s) => paths.forEach((el, i) => el.setAttribute('d', outline(specs[i], s.progress, around))),
    })
  }, { scope: box })
  return (
    <div ref={box} aria-hidden="true" className={`pointer-events-none absolute inset-x-0 z-10 ${className}`}>
      <Shape spec={tall} colour={colour} around={around} className="md:hidden" />
      <Shape spec={wide} colour={colour} around={around} className="hidden md:block" />
    </div>
  )
}

function Shape({ spec, colour, around, className }: { spec: DripSpec; colour: string; around?: boolean; className: string }) {
  return (
    <svg viewBox={`0 0 ${spec.w} ${depth(spec)}`} className={`block w-full ${className}`} style={{ overflow: 'visible' }}>
      <path data-drip d={outline(spec, 1, around)} fillRule="evenodd" fill={colour} />
    </svg>
  )
}
