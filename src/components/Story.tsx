import { shop } from '../shop.config'
import { Img } from './Img'

/** The photo's studio ground is the section colour, so the arm simply reaches in from the edge. */
export function Story() {
  const s = shop.story
  return (
    <section id="story" className="relative overflow-clip bg-lilac lg:min-h-[56rem]">
      <div className="wrap relative z-10 pt-24 lg:grid lg:grid-cols-12 lg:gap-x-10 lg:pt-36">
        <div className="lg:col-span-7">
          <h2 className="text-[3.25rem] lg:text-[6.5rem]">{s.heading}</h2>
          <div className="mt-8 max-w-[31rem] space-y-5 lg:mt-12">{s.text.map((t) => <p key={t}>{t}</p>)}</div>
        </div>
      </div>
      <div className="relative -mt-6 aspect-[4/5] w-full lg:absolute lg:top-0 lg:right-0 lg:mt-0 lg:aspect-auto lg:h-full lg:w-[52%]">
        <Img name={s.photo} alt={s.alt} sizes="(min-width: 1024px) 60vw, 100vw" className="h-full w-full object-cover object-[100%_52%]" />
      </div>
    </section>
  )
}
