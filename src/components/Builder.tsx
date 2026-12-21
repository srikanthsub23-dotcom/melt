import { useReducer, useRef, useState } from 'react'
import { shop, gbp, type Choice } from '../shop.config'
import { Thumb } from './Img'
import { Roll } from './Roll'
import { Stage, lift, type Sundae } from './Stage'

type Part = 'base' | 'scoops' | 'sauce' | 'topping'
const b = shop.builder
const PARTS: { id: Part; name: string; options: readonly Choice[]; art: string }[] = [
  { id: 'base', name: 'Bowl', options: b.bases, art: 'base' },
  { id: 'scoops', name: 'Scoops', options: b.scoops, art: 'scoop' },
  { id: 'sauce', name: 'Sauce', options: b.sauces, art: 'sauce' },
  { id: 'topping', name: 'Topping', options: b.toppings, art: 'topping' },
]
const START: Sundae = { base: 'wafer', scoops: ['strawberry'] }
const pick = (list: readonly Choice[], id?: string) => list.find((o) => o.id === id)
const list = (a: string[]) => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} and ${a.at(-1)}`)

function tally(s: Sundae) {
  const parts = [pick(b.bases, s.base), ...s.scoops.map((x) => pick(b.scoops, x)), pick(b.sauces, s.sauce), pick(b.toppings, s.topping)].filter((x) => !!x)
  return { price: parts.reduce((n, p) => n + p.price, 0), melt: Math.max(1, parts.reduce((n, p) => n + p.melt, 0)) }
}
function describe(s: Sundae) {
  const base = pick(b.bases, s.base)!.as
  if (!s.scoops.length) return `Just ${base} so far`
  const names = s.scoops.map((x) => pick(b.scoops, x)!.name)
  const uniq = [...new Set(names)].map((n) => { const c = names.filter((x) => x === n).length; return c === 1 ? n : `${c === 2 ? 'double' : 'triple'} ${n}` })
  const extra = [pick(b.sauces, s.sauce)?.name, pick(b.toppings, s.topping)?.name].filter((x) => !!x) as string[]
  const t = `${list(uniq)} in ${base}${extra.length ? `, with ${list(extra)}` : ''}`.toLowerCase()
  return t[0].toUpperCase() + t.slice(1)
}

const SCOOP_HINT = `Up to ${b.maxScoops} scoops. Doubles are fine.`

type State = { now: Sundae; past: Sundae[]; msg: string; n: number }
type Action = { do: 'choose'; part: Part; o: Choice } | { do: 'out'; o: Choice } | { do: 'undo' } | { do: 'empty' } | { do: 'order' } | { do: 'open'; part: Part }

/** All the rules live here, so quick taps always act on the sundae as it really is. */
function reduce(st: State, act: Action): State {
  const { now, past } = st
  const say = (msg: string): State => ({ ...st, msg, n: st.n + 1 })
  const go = (next: Sundae, msg: string): State => ({ now: next, past: [...past, now], msg, n: st.n + 1 })
  const bare = !now.scoops.length
  if (act.do === 'undo') {
    const was = past.at(-1)
    return was ? { now: was, past: past.slice(0, -1), msg: `Undone. ${describe(was)}.`, n: st.n + 1 } : say('Nothing to undo yet.')
  }
  if (act.do === 'empty') return bare ? say('It’s already empty.') : go({ base: now.base, scoops: [] }, 'Bowl emptied.')
  if (act.do === 'order') return say('Pick at least one scoop, then order.')
  // opening a tab says what its limit is
  if (act.do === 'open') return say(act.part === 'scoops' ? SCOOP_HINT : act.part === 'base' ? 'Pick one bowl.' : bare ? 'Pick a scoop first, so it has something to land on.' : `Pick one ${act.part}, or tap it again to take it off.`)
  if (act.do === 'out') {
    const i = now.scoops.lastIndexOf(act.o.id)
    if (i < 0) return st
    const scoops = now.scoops.filter((_, x) => x !== i)
    if (scoops.length) return go({ ...now, scoops }, `${act.o.name} out.`)
    const also = [pick(b.sauces, now.sauce), pick(b.toppings, now.topping)].filter((x) => !!x).map((x) => x.name.toLowerCase())
    return go({ base: now.base, scoops }, `${act.o.name} out${also.length ? `, and the ${list(also)} with it` : ''}.`)
  }
  const { part, o } = act
  if (part === 'scoops') {
    if (now.scoops.length >= b.maxScoops) return say(`${b.maxScoops} scoops is a full bowl. Take one out with its minus to swap it.`)
    return go({ ...now, scoops: [...now.scoops, o.id] }, `${o.name} in.`)
  }
  if (part === 'base') return o.id === now.base ? say(`It’s already in ${o.as}.`) : go({ ...now, base: o.id }, `Now in ${o.as}.`)
  if (bare) return say('Pick a scoop first, so it has something to land on.')
  if (now[part] === o.id) return go({ ...now, [part]: undefined }, `${o.name} off.`)
  const old = pick(PARTS.find((p) => p.id === part)!.options, now[part])
  return go({ ...now, [part]: o.id }, old ? `${o.name} instead of ${old.name.toLowerCase()}.` : `${o.name} on.`)
}

export function Builder({ onOrder }: { onOrder: (what: string) => void }) {
  const [{ now, past, msg, n }, act] = useReducer(reduce, { now: START, past: [], msg: SCOOP_HINT, n: 0 })
  const [tab, setTab] = useState<Part>('scoops')
  const leaving = useRef<gsap.core.Tween | null>(null)
  const stage = useRef<HTMLDivElement>(null)
  const added = useRef({ id: '', at: 0, x: 0, y: 0 })
  const { price, melt } = tally(now)
  const full = now.scoops.length >= b.maxScoops
  const bare = !now.scoops.length

  /** Finish whatever is still lifting off, then act. Returns true if something was. */
  const settle = () => { const t = leaving.current; leaving.current = null; t?.progress(1); return !!t }
  const run = (a: Action) => { settle(); act(a) }
  /** Lift a layer away first, then change the sundae. A second tap skips the wait instead of being lost. */
  const lifting = (key: string, a: Action) => {
    if (settle()) return act(a)
    const t = lift(stage.current!, key, () => { leaving.current = null; act(a) })
    if (t?.isActive() || t?.progress() === 0) leaving.current = t
  }
  const undo = () => {
    const was = past.at(-1)
    if (!was) return run({ do: 'undo' })
    lifting(now.topping && now.topping !== was.topping ? 'topping' : now.sauce && now.sauce !== was.sauce ? 'sauce' : now.scoops.length > was.scoops.length ? `scoop-${now.scoops.length - 1}` : 'none', { do: 'undo' })
  }
  const order = () => {
    if (!bare) return onOrder(`${describe(now)}, ${gbp(price)}`)
    run({ do: 'order' }); setTab('scoops')
    document.getElementById('sundae')!.scrollIntoView()
  }

  return (
    <section id="build" className="relative bg-pistachio pb-16 lg:pb-28">
      <div className="wrap pt-36 lg:grid lg:grid-cols-12 lg:gap-x-10 lg:pt-60">
        {/* on a short phone the jump lands just past the heading, so sundae, price and choices share one screen */}
        <h2 id="sundae" className="scroll-mt-6 text-[3.25rem] lg:col-span-12 lg:text-[6.5rem] max-lg:[@media(max-height:760px)]:-scroll-mt-[6.75rem]">{b.heading}</h2>

        <div className="lg:col-span-6 lg:row-span-2 lg:row-start-2">
          <p className="relative z-10 mt-5 -mb-14 flex items-start justify-between font-display text-[2.25rem] leading-none lg:mt-8 lg:-mb-24 lg:text-[4.5rem]">
            <span className="sr-only">{gbp(price)}{bare ? '' : `, melts in ${melt} minutes`}</span>
            <Roll value={gbp(price)} />
            <span aria-hidden="true" className={`relative ${bare ? 'invisible' : ''}`}><Roll value={String(melt)} /> <span className="text-[1.375rem] lg:text-[2.25rem]">min</span><span className="absolute top-full right-0 mt-1 font-sans text-small font-semibold whitespace-nowrap lg:mt-2">until it melts</span></span>
          </p>
          <div ref={stage} className="h-[41svh] max-h-[26rem] min-h-[15rem] md:max-lg:h-[46svh] md:max-lg:max-h-[34rem] lg:h-[min(61svh,44rem)] lg:max-h-none">
            <Stage sundae={now} label={describe(now)} />
          </div>
          <div className="mt-1 mb-1 flex min-h-14 items-center justify-between gap-4 lg:mt-3">
            <p role="status" className="text-small leading-tight font-medium">{msg}{n % 2 ? '\u00a0' : ''}</p>
            <button type="button" className="link quiet shrink-0" onClick={undo} aria-disabled={!past.length || undefined}>Undo</button>
          </div>
        </div>

        <div className="lg:col-span-6 lg:col-start-7 lg:row-start-2 lg:pt-10">
          <div className="flex justify-between gap-1 border-b-2 border-cocoa lg:mt-1">
            {PARTS.map((p) => (
              <button key={p.id} type="button" aria-pressed={tab === p.id} onClick={() => { setTab(p.id); run({ do: 'open', part: p.id }) }}
                className="min-h-12 flex-1 rounded-t-2xl font-semibold lg:min-h-16 lg:text-[1.375rem] aria-pressed:bg-cocoa aria-pressed:text-milk">{p.name}</button>
            ))}
          </div>

          {PARTS.map((p) => (
            <fieldset key={p.id} className={`${tab === p.id ? '' : 'hidden'} mt-4 min-h-[15.25rem] min-w-0 max-[380px]:min-h-[16.5rem] lg:mt-7 lg:min-h-[23rem]`}>
              <legend className="sr-only">{p.name}, {p.id === 'scoops' ? `up to ${b.maxScoops}` : 'pick one'}</legend>
              <div className="grid grid-cols-3 gap-x-2 gap-y-3 lg:gap-x-6 lg:gap-y-7">
                {p.options.map((o) => {
                  const scoop = p.id === 'scoops'
                  const n = scoop ? now.scoops.filter((x) => x === o.id).length : now[p.id as 'base'] === o.id ? 1 : 0
                  return (
                    <div key={o.id} className="relative min-w-0">
                      <button type="button" aria-pressed={scoop ? undefined : n > 0} aria-disabled={(scoop && full) || undefined} onClick={(e) => { if (scoop) added.current = { id: o.id, at: e.timeStamp, x: e.clientX, y: e.clientY }; run({ do: 'choose', part: p.id, o }) }}
                        className="group flex w-full min-w-0 flex-col items-center text-center text-small leading-tight lg:text-[1.0625rem]">
                        <span className={`relative block h-[3.9rem] w-[3.9rem] rounded-full transition-transform duration-300 ease-[cubic-bezier(.2,1.6,.4,1)] group-active:scale-90 lg:h-[7.5rem] lg:w-[7.5rem] [@media(hover:hover)]:group-hover:-translate-y-1 ${n ? 'bg-milk ring-3 ring-cocoa' : 'bg-cocoa/12'}`}>
                          <Thumb name={p.id === 'base' ? `base-${o.id}-${o.id === 'coupe' ? 'front' : 'back'}` : `${p.art}-${o.id}`} className={`absolute inset-0 h-full w-full ${p.id === 'base' ? 'p-[17%]' : 'p-[9%]'} ${scoop && full && !n ? 'opacity-40' : ''}`} />
                        </span>
                        <span className="mt-1.5 font-semibold">{o.name}{scoop && n > 0 && <span className="sr-only"> in the bowl</span>}</span>
                        <span className="tnum">{n > 1 && `${n} × `}{gbp(o.price)}</span>
                      </button>
                      {scoop && n > 0 && (
                        <button type="button" aria-label={`Take out one ${o.name.toLowerCase()}`} onClick={(e) => {
                          // the minus has only just appeared under a double tap: that means two scoops, not none
                          const a = added.current
                          if (a.id === o.id && e.detail && e.timeStamp - a.at < 450 && Math.hypot(e.clientX - a.x, e.clientY - a.y) < 16) return run({ do: 'choose', part: p.id, o })
                          if (n === 1) e.currentTarget.parentElement!.querySelector('button')!.focus(); run({ do: 'out', o })
                        }}
                          className="absolute top-2 left-1/2 ml-7 grid h-11 w-11 place-items-center lg:top-9 lg:ml-13">
                          <span className="grid h-7 w-7 place-items-center rounded-full bg-cocoa"><span className="h-[3px] w-3 rounded-full bg-milk" /></span>
                        </button>
                      )}
                    </div>
                  )
                })}
              </div>
            </fieldset>
          ))}
        </div>

        <div className="mt-5 border-t-2 border-cocoa pt-4 lg:col-span-6 lg:col-start-7 lg:row-start-3 lg:mt-6 lg:self-end">
          <p className="max-w-[34rem] font-medium min-h-[3.1em]">{describe(now)}.{bare && ' Add a scoop to order it.'}</p>
          <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2">
            <button type="button" className="btn max-sm:w-full" aria-disabled={bare || undefined}
              onClick={order}>Order this sundae{bare ? '' : <span className="tnum ml-3 font-medium">{gbp(price)}</span>}</button>
            <button type="button" className="link quiet" onClick={() => (bare ? run({ do: 'empty' }) : lifting('scoop', { do: 'empty' }))} aria-disabled={bare || undefined}>Empty the bowl</button>
          </div>
        </div>
      </div>
    </section>
  )
}
