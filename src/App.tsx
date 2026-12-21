import { useState, type CSSProperties } from 'react'
import { shop } from './shop.config'
import { Builder } from './components/Builder'
import { Header } from './components/Header'
import { Hero } from './components/Hero'
import { Menu } from './components/Menu'
import { Order } from './components/Order'
import { Story } from './components/Story'
import { Visit } from './components/Visit'

const vars = Object.fromEntries(Object.entries(shop.colours).map(([k, v]) => [`--${k}`, v])) as CSSProperties

export function App() {
  const [order, setOrder] = useState<string | null>(null)
  const open = (what: string) => { if (shop.orderUrl) location.href = shop.orderUrl; else setOrder(what) }
  return (
    <div style={vars} className="bg-butter text-cocoa">
      <Header />
      <main>
        <Hero />
        <Builder onOrder={open} />
        <Menu />
        <Story />
        <Visit onOrder={open} />
      </main>
      <footer className="wrap bg-cocoa pt-16 pb-10 text-milk lg:pt-24">
        <p className="font-display text-[3.25rem] leading-[.94] text-butter lg:text-[6.5rem]">{shop.credit}</p>
        <div className="mt-10 flex flex-col gap-4 text-small md:flex-row md:justify-between lg:mt-16">
          <p className="max-w-[28rem]">{shop.name} is a made-up shop. The dishes, prices and postcode are invented. The photographs and film are from Pexels.</p>
          <a href="#top" className="link quiet self-start">Back to the top</a>
        </div>
      </footer>
      <Order what={order} onClose={() => setOrder(null)} />
    </div>
  )
}
