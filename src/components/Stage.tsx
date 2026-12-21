import { useRef, type CSSProperties } from 'react'
import { useGSAP } from '@gsap/react'
import { gsap, ScrollTrigger, reduced } from '../lib/motion'
import { shop, type Choice } from '../shop.config'
import { Img } from './Img'

export type Sundae = { base: string; scoops: string[]; sauce?: string; topping?: string }

/* Every layer was made for one camera, so positions are plain geometry.
   One unit is a scoop radius; the frame is 4.4 by 5.8 units. */
const W = 4.4, H = 5.8, TILT = 0.974
/* Scoops are turned, never mirrored: a mirrored one would be lit from the wrong side. */
type Slot = { x: number; z: number; s: number; turn?: number }
const SLOTS: Record<number, Slot[]> = {
  0: [],
  1: [{ x: 0, z: 0.42, s: 1.04 }],
  2: [{ x: -0.47, z: 0.36, s: 0.84 }, { x: 0.55, z: 0.4, s: 0.87, turn: 16 }],
  3: [{ x: -0.47, z: 0.36, s: 0.84 }, { x: 0.55, z: 0.4, s: 0.87, turn: 16 }, { x: 0.02, z: 1.27, s: 0.86, turn: -7 }],
}
const box = (x: number, z: number, w: number, h: number, ox: number, oy: number): CSSProperties => ({
  left: `${((W / 2 + x - w * ox) / W) * 100}%`,
  top: `${((H / 2 - (z - 0.55) * TILT - h * oy) / H) * 100}%`,
  width: `${(w / W) * 100}%`,
  height: `${(h / H) * 100}%`,
})
const scoopBox = ({ x, z, s }: Slot) => box(x, z, 2.478 * s, 2.013 * s, 0.57, 0.51)
const dressBox = ({ x, z, s }: Slot) => box(x, z, 3.2 * s, 4.2 * s, 0.5, 0.651)

const SIZES = '(min-width: 1024px) 42vw, 80vw'

export function Stage({ sundae, label }: { sundae: Sundae; label: string }) {
  const root = useRef<HTMLDivElement>(null)
  const seen = useRef<Set<string> | null>(null)
  const { base, scoops, sauce, topping } = sundae
  const slots = SLOTS[scoops.length]
  const crown = scoops.length === 3 ? [2] : slots.map((_, i) => i)
  const top = (shop.builder.toppings as readonly Choice[]).find((t) => t.id === topping)
  const topOn = top?.spread ? crown : crown.slice(0, 1)
  const keys = [`base-${base}`, ...scoops.map((_, i) => `scoop-${i}`), ...(sauce ? crown.map((c) => `sauce-${sauce}-${c}`) : []), ...(topping ? topOn.map((c) => `topping-${topping}-${c}`) : [])]
  const id = `${keys.join()}|${scoops.join()}`

  const { contextSafe } = useGSAP({ scope: root })
  const land = contextSafe((els: Element[], delay = 0) => {
    const fall = root.current!.clientHeight * 0.75
    const tl = gsap.timeline({ delay })
    tl.set(els, { autoAlpha: 1 }, 0)
      .fromTo(els, { y: -fall, scaleY: 1.06, scaleX: 0.96 }, { y: 0, duration: 0.42, ease: 'power2.in', stagger: 0.05 }, 0)
      .to(els, { scaleY: 0.86, scaleX: 1.07, duration: 0.09, ease: 'power2.out', stagger: 0.05 }, 0.42)
      .to(els, { scaleY: 1, scaleX: 1, duration: 0.75, ease: 'elastic.out(1, 0.42)', stagger: 0.05 }, 0.51)
      // what was already there takes the weight a beat later
      .to('[data-pile]', { scaleY: 0.965, duration: 0.09, ease: 'power2.out' }, 0.46)
      .to('[data-pile]', { scaleY: 1, duration: 0.6, ease: 'elastic.out(1, 0.45)' }, 0.55)
    return tl
  })

  // a new bowl comes up from below and catches the ice cream, which hops to let it in
  const swap = contextSafe((bowl: Element[]) => {
    const h = root.current!.clientHeight, rest = [...root.current!.querySelectorAll('[data-key]')].filter((e) => !bowl.includes(e))
    gsap.killTweensOf(rest, 'y')
    gsap.timeline()
      .fromTo(bowl, { y: h * 0.3, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.3, ease: 'power3.out' }, 0)
      .to(rest, { y: -h * 0.07, duration: 0.16, ease: 'power2.out' }, 0)
      .to(rest, { y: 0, duration: 0.18, ease: 'power2.in' }, 0.16)
      .to('[data-pile]', { scaleY: 0.96, duration: 0.09, ease: 'power2.out' }, 0.32)
      .to('[data-pile]', { scaleY: 1, duration: 0.6, ease: 'elastic.out(1, 0.45)' }, 0.41)
  })

  useGSAP(() => {
    const find = (k: string) => [...root.current!.querySelectorAll(`[data-key="${k}"]`)]
    if (!seen.current) {
      // first sight: the bowl and one scoop arrive as the section does
      seen.current = new Set(keys)
      if (reduced()) return
      const bowl = find(`base-${base}`), scoop = find('scoop-0')
      gsap.set([...bowl, ...scoop], { autoAlpha: 0 })
      ScrollTrigger.create({ trigger: root.current, start: 'top 60%', once: true, onEnter: () => { swap(bowl); land(scoop, 0.3) } })
      return
    }
    const fresh = keys.filter((k) => !seen.current!.has(k))
    seen.current = new Set(keys)
    if (fresh.length && !reduced()) {
      gsap.set(root.current!.querySelectorAll('[data-key]'), { autoAlpha: 1 })
      const bowl = fresh.filter((k) => k.startsWith('base-')), others = fresh.filter((k) => !k.startsWith('base-'))
      if (bowl.length) swap(bowl.flatMap(find))
      if (others.length) land(others.flatMap(find))
    }
  }, { scope: root, dependencies: [id] })

  const drop = 'h-full w-full origin-[50%_92%] will-change-transform'
  const layer = 'absolute transition-[left,top,width,height] duration-300 ease-out motion-reduce:transition-none'
  const garnish = topping && topOn.map((c) => (
    <div key={`t${topping}${c}`} className={layer} style={dressBox(slots[c])}>
      <div data-key={`topping-${topping}-${c}`} className={drop}><Img name={`topping-${topping}`} alt="" sizes={SIZES} className="h-full w-full" /></div>
    </div>
  ))

  return (
    <div ref={root} role="img" aria-label={label} className="relative mx-auto h-full max-w-full" style={{ aspectRatio: `${W} / ${H}` }}>
      <div className={`absolute rounded-[50%] bg-cocoa/25 blur-md ${base === 'coupe' ? 'bottom-[1.5%] left-[32%] h-[4%] w-[42%]' : 'bottom-[4.5%] left-[17%] h-[5%] w-[70%]'}`} />
      <div data-pile className="absolute inset-0 origin-bottom">
        <div data-key={`base-${base}`} className={`absolute inset-0 ${drop}`}><Img name={`base-${base}-back`} alt="" sizes={SIZES} className="h-full w-full" />
          {base === 'coupe' && scoops.length > 0 && <div className="absolute top-[49%] left-[17%] h-[15%] w-[66%] rounded-[50%_50%_46%_46%] bg-[#e58ca1]" />}
        </div>
        {/* wafers go in behind the ice cream, so it covers their ends */}
        {top?.tucked && garnish}
        {scoops.map((s, i) => (
          <div key={i} className={layer} style={scoopBox(slots[i])}>
            {i === 2 && <div className="absolute top-[72%] left-[14%] h-[34%] w-[72%] rounded-[50%] bg-cocoa/60 blur-lg" />}
            <div data-key={`scoop-${i}`} className={drop}>
              <Img key={s} name={`scoop-${s}`} alt="" sizes="(min-width: 1024px) 24vw, 45vw" className="relative h-full w-full"
                style={{ transform: `rotate(${slots[i].turn ?? 0}deg)` }} />
            </div>
          </div>
        ))}
        {sauce && crown.map((c) => (
          <div key={`s${sauce}${c}`} className={layer} style={dressBox(slots[c])}>
            <div data-key={`sauce-${sauce}-${c}`} className={drop}><Img name={`sauce-${sauce}`} alt="" sizes={SIZES} className="h-full w-full" /></div>
          </div>
        ))}
        {!top?.tucked && garnish}
        <div data-key={`base-${base}`} className={`absolute inset-0 ${drop}`}>
          {base === 'coupe' && scoops.length > 0 && <div className="absolute top-[62%] left-[19%] h-[9%] w-[62%] rounded-[50%/22%_22%_78%_78%] bg-[#dd7f97]" />}
          <Img name={`base-${base}-front`} alt="" sizes={SIZES} className="relative h-full w-full" />
        </div>
      </div>
    </div>
  )
}

/** Lifts the newest layer away before the state behind it changes. Anything resting on it goes too. */
export function lift(root: HTMLElement, key: string, done: () => void) {
  const els = root.querySelectorAll(key === 'scoop' ? '[data-key^="scoop"],[data-key^="sauce"],[data-key^="topping"]' : `[data-key^="${key}"]`)
  if (reduced() || !els.length) { done(); return null }
  gsap.killTweensOf(els)
  return gsap.to(els, { y: -root.clientHeight * 0.35, autoAlpha: 0, scaleY: 1.05, duration: 0.24, ease: 'power2.in', onComplete: () => { done(); gsap.set(els, { clearProps: 'all' }) } })
}
