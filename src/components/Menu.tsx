import { shop, gbp } from '../shop.config'
import pictures from '../generated/images.json'
import { Drip } from './Drip'
import { Img } from './Img'

type Item = { name: string; melts: number | null; price: number; text: string; photo?: string; alt?: string }

function Minutes({ n, big }: { n: number | null; big?: boolean }) {
  if (n === null) return <span className={`font-display leading-none ${big ? 'text-4xl' : 'text-[1.625rem] lg:text-[2rem]'}`}>never</span>
  return (
    <span className="whitespace-nowrap">
      <span className={`font-display leading-none ${big ? 'text-4xl lg:text-5xl' : 'text-[2.25rem] lg:text-[3rem]'}`}>{n}</span>
      <span className="ml-1.5 text-small font-medium">min</span>
    </span>
  )
}

/** Each photographed dish gets its own composition. */
const LAYOUT: Record<string, { grid: string; photo: string; text: string; img: string; ratio: string; sizes: string }> = {
  'menu-ripple': { grid: 'lg:my-20', photo: 'max-lg:-mx-5 md:max-lg:-mx-12 lg:col-span-8 lg:-ml-12', text: 'lg:col-span-4 lg:self-end', img: 'object-cover', ratio: 'aspect-[16/15] lg:aspect-[16/14]', sizes: '(min-width: 1024px) 66vw, 100vw' },
  'menu-cone': { grid: 'lg:my-20', photo: 'ml-auto w-[78%] lg:col-span-5 lg:col-start-8 lg:row-start-1 lg:w-full', text: 'lg:col-span-6 lg:col-start-1 lg:row-start-1 lg:self-center lg:text-right', img: 'object-cover', ratio: 'aspect-[3/4]', sizes: '(min-width: 1024px) 40vw, 78vw' },
  'menu-glass': { grid: 'lg:my-20', photo: 'w-[78%] lg:col-span-5 lg:col-start-1 lg:w-full', text: 'lg:col-span-6 lg:col-start-7 lg:self-center', img: 'object-cover', ratio: 'aspect-[3/4]', sizes: '(min-width: 1024px) 40vw, 78vw' },
  'menu-pot': { grid: 'lg:mt-20 lg:mb-20', photo: 'max-lg:-mx-5 md:max-lg:-mx-12 lg:col-span-12 lg:col-start-1 lg:-mx-12', text: 'lg:col-span-5 lg:col-start-1 lg:row-start-1 lg:self-center lg:z-10', img: 'object-cover object-[50%_58%] lg:ml-auto lg:w-[62%]', ratio: 'aspect-[1/1] bg-pistachio lg:aspect-[21/10]', sizes: '(min-width: 1024px) 62vw, 100vw' },
}

function Feature({ item }: { item: Item }) {
  const l = LAYOUT[item.photo!]
  const wide = item.photo === 'menu-pot'
  return (
    <li className={`my-10 grid gap-x-10 gap-y-5 lg:grid-cols-12 ${l.grid}`}>
      <div className={`${l.photo} ${l.ratio} overflow-hidden ${wide ? 'lg:row-start-1' : ''}`}>
        <Img name={item.photo!} alt={item.alt!} sizes={l.sizes} className={`h-full w-full ${l.img}`} />
      </div>
      <div className={l.text}>
        <h3 className={`text-[4rem] leading-[.88] ${item.photo === 'menu-ripple' ? 'lg:text-[clamp(4rem,6.8vw,7.5rem)]' : 'lg:text-[clamp(5rem,9vw,10rem)]'}`}>{item.name}</h3>
        <p className={`mt-5 max-w-[26rem] lg:mt-7 ${item.photo === 'menu-cone' ? 'lg:ml-auto' : ''}`}>{item.text}</p>
        <p className={`mt-4 flex items-baseline gap-8 ${item.photo === 'menu-cone' ? 'lg:justify-end' : ''}`}><Minutes n={item.melts} big /><span className="tnum text-xl font-semibold">{gbp(item.price)}</span></p>
      </div>
    </li>
  )
}

function Row({ item }: { item: Item }) {
  return (
    <li className="grid grid-cols-[4.75rem_1fr_auto] items-baseline gap-x-3 border-t-2 border-cocoa py-5 lg:grid-cols-12 lg:gap-x-10 lg:py-7">
      <span className="lg:col-span-2"><Minutes n={item.melts} /></span>
      <h3 className="text-2xl leading-none lg:col-span-4 lg:text-[2.25rem]">{item.name}</h3>
      <span className="tnum font-semibold lg:order-last lg:col-span-1 lg:text-right">{gbp(item.price)}</span>
      <p className="col-span-2 col-start-2 mt-2 max-w-[34rem] lg:col-span-5 lg:col-start-auto lg:mt-0">{item.text}</p>
    </li>
  )
}

export function Menu() {
  const m = shop.menu
  return (
    <section id="menu" className="relative bg-milk pb-20 lg:pb-32">
      <Drip colour="var(--pistachio)"
        tall={{ w: 390, edge: 20, runs: [[58, 16, 78], [118, 8, 20], [204, 11, 40], [290, 18, 104], [352, 9, 30]] }}
        wide={{ w: 1440, edge: 34, runs: [[152, 30, 120], [262, 16, 40], [520, 22, 74], [668, 36, 178], [796, 17, 48], [1088, 26, 96], [1210, 15, 28], [1322, 32, 148]] }} />
      <div className="wrap overflow-x-clip pt-40 lg:pt-64">
        <div className="lg:grid lg:grid-cols-12 lg:gap-x-10">
          <h2 className="text-[3.25rem] lg:col-span-8 lg:text-[6.5rem]">{m.heading}</h2>
          <p className="mt-5 max-w-[22rem] lg:col-span-4 lg:self-end lg:pb-2">{m.intro}</p>
        </div>
        <ol className="mt-12 lg:mt-20">
          {(m.items as readonly Item[]).map((i) => (i.photo && i.photo in pictures ? <Feature key={i.name} item={i} /> : <Row key={i.name} item={i} />))}
        </ol>
        <p className="border-t-2 border-cocoa pt-5 text-small"><span className="block max-w-[30rem] lg:max-w-none">{m.allergens}</span></p>
      </div>
    </section>
  )
}
