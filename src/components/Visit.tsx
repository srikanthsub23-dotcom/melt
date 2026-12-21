import { useEffect, useState } from 'react'
import { shop } from '../shop.config'
import { Drip } from './Drip'

const v = shop.visit
const clock = (t: string) => { const [h, m] = t.split(':').map(Number); return `${h % 12 || 12}${m ? `.${String(m).padStart(2, '0')}` : ''}${h < 12 ? 'am' : 'pm'}` }

function status(d = new Date()) {
  const f = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: v.timezone, weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(d).map((p) => [p.type, p.value]))
  const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(f.weekday), t = `${f.hour}:${f.minute}`
  const at = (n: number) => v.hours.find((h) => (h.days as readonly number[]).includes(n))!
  const o = at(day).open
  if (o && t >= o[0] && t < o[1]) return { day, text: `Open now, until ${clock(o[1])}` }
  if (o && t < o[0]) return { day, text: `Closed now, opens today at ${clock(o[0])}` }
  for (let i = 1; i < 8; i++) {
    const n = at((day + i) % 7)
    if (n.open) return { day, text: `Closed now, opens ${i === 1 ? 'tomorrow' : new Intl.DateTimeFormat('en-GB', { weekday: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(2023, 0, 1 + ((day + i) % 7))))} at ${clock(n.open[0])}` }
  }
  return { day, text: 'Closed' }
}

export function Visit({ onOrder }: { onOrder: (what: string) => void }) {
  const [now, setNow] = useState<{ day: number; text: string }>()
  useEffect(() => { const go = () => setNow(status()); go(); const t = setInterval(go, 60000); return () => clearInterval(t) }, [])
  return (
    <section id="visit" className="relative bg-strawberry pb-20 lg:pb-32">
      <Drip colour="var(--lilac)"
        tall={{ w: 390, edge: 22, runs: [[42, 9, 26], [108, 18, 88], [172, 10, 36], [246, 14, 60], [318, 8, 18], [362, 13, 74]] }}
        wide={{ w: 1440, edge: 36, runs: [[70, 18, 46], [214, 34, 160], [330, 20, 62], [452, 14, 24], [760, 28, 112], [880, 18, 40], [1012, 35, 184], [1140, 21, 72], [1370, 25, 98]] }} />
      <div className="wrap pt-40 lg:grid lg:grid-cols-12 lg:gap-x-10 lg:pt-64">
        <h2 className="text-[3.25rem] lg:col-span-12 lg:text-[6.5rem]">{v.heading}</h2>
        <div className="mt-10 lg:col-span-5 lg:mt-16">
          <p className="min-h-[1.55em] font-semibold" aria-live="off">{now?.text ?? ''}</p>
          <table className="mt-3 w-full">
            <caption className="sr-only">Opening hours</caption>
            <tbody>
              {v.hours.map((h) => {
                const today = now && (h.days as readonly number[]).includes(now.day)
                return (
                  <tr key={h.label} className={`border-t-2 border-cocoa ${today ? 'font-bold' : ''}`} aria-current={today ? 'date' : undefined}>
                    <th scope="row" className="py-3 text-left font-[inherit]">{h.label}</th>
                    <td className="tnum py-3 text-right">{h.open ? `${clock(h.open[0])} to ${clock(h.open[1])}` : 'Closed'}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
          <address className="mt-8 border-t-2 border-cocoa pt-5 not-italic">
            <span className="block font-display text-[1.75rem] leading-tight">{v.street}</span>
            <span className="block">{v.town}</span>
            <a href={`tel:${v.phone.replace(/ /g, '')}`} className="link quiet inline-flex items-center">{v.phone}</a>
          </address>
          <button type="button" className="btn mt-6 max-sm:w-full" onClick={() => onOrder('')}>Order for collection</button>
          <p className="mt-4 max-w-[24rem] text-small">{v.collection}</p>
        </div>
        <figure className="mt-12 max-md:-mx-5 lg:col-span-6 lg:col-start-7 lg:mt-16 lg:-mr-12">
          <Map />
          <figcaption className="mt-3 text-small max-md:px-5">{v.note}</figcaption>
        </figure>
      </div>
    </section>
  )
}

/** A placeholder map. Swap the figure for an embed on a real build. */
function Map() {
  const road = { fill: 'none', stroke: 'var(--milk)', strokeLinecap: 'round' as const }
  const t = { fill: 'var(--cocoa)', fontFamily: 'var(--font-sans)', fontWeight: 600, fontSize: 21 }
  return (
    <svg viewBox="0 0 640 520" role="img" aria-label={`Drawn map: ${v.street} runs between Frost Lane and the canal`} className="block w-full" style={{ background: 'color-mix(in srgb, var(--strawberry) 55%, var(--milk))' }}>
      <path d="M-20 402C120 372 190 438 318 424S520 340 660 372V540H-20Z" fill="var(--lilac)" />
      <path d="M448 -10C470 44 540 70 584 52S640 20 660 34V-20H448Z" fill="var(--pistachio)" />
      <path d="M36 214C60 196 142 190 158 214S150 312 132 326 52 330 40 308 22 226 36 214Z" fill="var(--pistachio)" />
      <path {...road} strokeWidth="36" d="M-20 172C130 128 262 176 372 148S560 128 660 164" id="map-thaw" />
      <path {...road} strokeWidth="24" d="M214 -20C226 60 206 120 220 166S252 330 238 436" id="map-frost" />
      <path {...road} strokeWidth="18" d="M470 142C462 220 498 270 486 374" />
      <path {...road} strokeWidth="11" d="M228 292C310 272 402 288 482 268M-20 60C70 40 150 66 212 52M372 148C368 96 392 50 384 -20M486 316C550 300 606 320 660 300" />
      <text {...t}><textPath href="#map-thaw" startOffset="8%"><tspan dy="6">Thaw Street</tspan></textPath></text>
      <text {...t} fontSize="18"><textPath href="#map-frost" startOffset="44%"><tspan dy="5">Frost Lane</tspan></textPath></text>
      <text {...t} x="50" y="470">The canal</text>
      <path d="M352 24C392 24 420 52 420 88 420 128 378 138 356 178 350 138 286 130 286 88 286 52 314 24 352 24Z" fill="var(--cocoa)" />
      <text x="353" y="99" textAnchor="middle" fill="var(--butter)" fontFamily="var(--font-display)" fontSize="38">{shop.name}</text>
    </svg>
  )
}
