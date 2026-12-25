import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { useGSAP } from '@gsap/react'
import { letters } from '../generated/letters'
import { shop } from '../shop.config'
import { gsap, ScrollTrigger, reduced, useReduced } from '../lib/motion'
import { Drip, depth } from './Drip'
import type { DripSpec } from '../lib/drip'
import { src } from './Img'

const TALL: DripSpec = { w: 390, edge: 24, runs: [[34, 13, 58], [92, 9, 22], [156, 17, 96], [226, 10, 34], [262, 8, 14], [330, 15, 66]] }
const WIDE: DripSpec = { w: 1440, edge: 40, runs: [[86, 26, 88], [204, 17, 34], [342, 34, 168], [470, 18, 52], [604, 24, 104], [742, 15, 26], [930, 30, 132], [1046, 17, 44], [1196, 36, 196], [1346, 21, 70]] }
const run = (s: DripSpec) => `${((depth(s) / s.w) * 100).toFixed(2)}vw`

const BIG = 60000
const field = `M${-BIG} ${-BIG}H${BIG}V${BIG}H${-BIG}Z`

/** A sheet of butter with the word cut out of it, over the footage. */
function Sheet({ kind, className }: { kind: 'wide' | 'tall'; className: string }) {
  const l = letters[kind]
  return (
    <svg data-sheet={kind} viewBox={`0 0 ${l.w} ${l.h}`} aria-hidden="true" className={className} style={{ overflow: 'visible' }}>
      <path d={field + l.d} fillRule="evenodd" fill="var(--butter)" />
    </svg>
  )
}

export function Hero() {
  const root = useRef<HTMLElement>(null)
  const video = useRef<HTMLVideoElement>(null)
  const [play, setPlay] = useState(false)
  const still = useReduced()

  // Fetch the footage only once the page has settled; the poster holds the frame until then.
  useEffect(() => {
    if (still) return
    const go = () => setPlay(true)
    const t = setTimeout(go, 1800)
    addEventListener('scroll', go, { once: true, passive: true })
    return () => { clearTimeout(t); removeEventListener('scroll', go) }
  }, [still])
  useEffect(() => {
    const v = video.current
    if (!v || !play || still) return
    v.load()
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) v.play().catch(() => {}); else v.pause() })
    io.observe(v)
    return () => io.disconnect()
  }, [play, still])

  useGSAP(() => {
    if (reduced()) return
    const sheets = [...root.current!.querySelectorAll<SVGSVGElement>('[data-sheet]')].map((el) => ({ el, path: el.querySelector('path')!, l: letters[el.dataset.sheet as 'wide' | 'tall'] }))
    const front = root.current!.querySelector('[data-front]') as HTMLElement
    const state = { p: 0 }
    const stick = root.current!.querySelector('[data-stick]')!
    const draw = () => {
      const pin = stick.getBoundingClientRect()
      for (const { el, path, l } of sheets) {
        const r = el.getBoundingClientRect()
        if (!r.width) continue
        const u = r.width / l.w, [fx, fy, fr] = l.focus
        // enough zoom for the fattest stroke to cover the whole screen
        const end = (Math.hypot(innerWidth, pin.height) / 2 / (fr * u)) * 1.12
        const s = Math.exp(Math.log(end) * state.p)
        // the screen centre, in letter units; the focus drifts there as we go in
        const cx = (innerWidth / 2 - r.left) / u, cy = (pin.top + pin.height / 2 - r.top) / u
        const k = (s - 1) / (end - 1)
        const tx = fx + (cx - fx) * k, ty = fy + (cy - fy) * k
        path.setAttribute('transform', `translate(${tx - fx * s} ${ty - fy * s}) scale(${s})`)
        path.style.visibility = state.p > 0.995 ? 'hidden' : ''
      }
    }
    gsap.timeline({ scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom bottom', scrub: 0.5, invalidateOnRefresh: true } })
      .to(state, { p: 1, duration: 0.82, ease: 'power1.in', onUpdate: draw }, 0)
      .to(front, { autoAlpha: 0, y: 30, duration: 0.12, ease: 'power1.in' }, 0)
      .to({}, { duration: 0.18 })
    ScrollTrigger.addEventListener('refresh', draw)
    return () => ScrollTrigger.removeEventListener('refresh', draw)
  }, { scope: root })

  return (
    <section ref={root} id="top" className="relative z-10 h-[100svh] bg-butter motion-safe:h-[calc(150svh+100lvh)]"
      style={{ '--run-tall': run(TALL), '--run-wide': run(WIDE) } as CSSProperties}>
      {/* Pinned at the tallest the screen gets (lvh), so nothing opens up underneath when a phone hides its address bar.
          The words and the button keep to the shortest (svh), so they are never behind it. */}
      <div data-stick className="sticky top-0 h-[100svh] motion-safe:h-[100lvh]">
        {/* Footage and sheet both hang below the screen edge and are cut into drips there, so they run into the next section. */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[calc(100%+var(--run-tall))] overflow-hidden md:h-[calc(100%+var(--run-wide))]">
        <picture>
          <source media="(min-aspect-ratio: 1/1)" srcSet={`${src('hero-wide', 1200, 'avif')} 1200w, ${src('hero-wide', 1800, 'avif')} 1800w`} sizes="100vw" type="image/avif" />
          <source media="(min-aspect-ratio: 1/1)" srcSet={src('hero-wide', 1800)} />
          <source srcSet={src('hero-tall', 480, 'avif')} type="image/avif" />
          <img src={src('hero-tall', 480)} alt="" fetchPriority="high" className="absolute inset-0 h-full w-full object-cover" />
        </picture>
        {!still && (
          <video ref={video} muted loop playsInline preload="none" aria-hidden="true" tabIndex={-1} className="absolute inset-0 h-full w-full object-cover">
            {play && <>
              <source media="(min-aspect-ratio: 1/1)" src="/video/hero-wide.webm" type="video/webm; codecs=av01.0.08M.08" />
              <source media="(min-aspect-ratio: 1/1)" src="/video/hero-wide.mp4" type="video/mp4" />
              <source src="/video/hero-tall.webm" type="video/webm; codecs=av01.0.05M.08" />
              <source src="/video/hero-tall.mp4" type="video/mp4" />
            </>}
          </video>
        )}
        <div className="absolute inset-x-0 top-[100svh] bottom-0 hidden bg-butter motion-reduce:block" />
        <div className="absolute inset-x-0 top-0 h-[100svh]">
        {/* phone: two by two. wide: one line. */}
        <div className="absolute inset-x-3 top-16 bottom-[12.75rem] flex items-center justify-center landscape:hidden md:bottom-52 md:inset-x-8">
          <Sheet kind="tall" className="max-h-full w-full" />
        </div>
        <div className="absolute inset-x-[2.2vw] top-16 bottom-32 hidden items-center justify-center landscape:flex">
          <Sheet kind="wide" className="max-h-full w-full" />
        </div>
        </div>
        <Drip around colour="var(--pistachio)" tall={TALL} wide={WIDE} className="top-[calc(100svh-1px)] motion-safe:top-[calc(100lvh-1px)]" />
        </div>
        <div className="absolute inset-x-0 top-0 h-[100svh]">
        <h1 className="sr-only">{shop.name}</h1>
        <div data-front className="wrap absolute inset-x-0 bottom-0 flex flex-col items-start gap-5 pb-7 landscape:flex-row landscape:items-end landscape:justify-between md:pb-10">
          <p className="max-w-[24rem] text-[1.1875rem] leading-snug font-medium lg:text-[1.375rem]">{shop.heroLine}</p>
          <a href="#sundae" className="btn max-sm:w-full">Build your sundae</a>
        </div>
        </div>
      </div>
    </section>
  )
}
