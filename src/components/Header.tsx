import { useEffect, useState } from 'react'
import { shop } from '../shop.config'

/** Sits quietly on the hero, leaves on the way down, returns on the way up. */
export function Header() {
  const [mode, setMode] = useState<'top' | 'away' | 'back'>('top')
  useEffect(() => {
    let last = scrollY
    const on = () => {
      const y = scrollY, hero = document.getElementById('top')!.offsetHeight - 80
      // stay out of the way while someone is building
      const b = document.getElementById('build')!.getBoundingClientRect(), building = b.top < 80 && b.bottom > innerHeight * 0.4
      if (y < 40) setMode('top')
      else if (y < hero || building || y > last + 4) setMode('away')
      else if (y < last - 4) setMode('back')
      last = y
    }
    on()      // the page may already have been scrolled before this script arrived
    if (scrollY >= 40) setMode('away')
    addEventListener('scroll', on, { passive: true })
    return () => removeEventListener('scroll', on)
  }, [])
  return (
    <header className={`fixed inset-x-0 top-0 z-40 transition-transform duration-300 focus-within:translate-y-0 motion-reduce:transition-none ${mode === 'away' ? '-translate-y-full' : ''} ${mode === 'back' ? 'bg-milk' : ''}`}>
      <a href="#sundae" className="btn absolute top-2 left-2 z-10 not-focus:sr-only">Skip to the sundae builder</a>
      <nav aria-label="Main" className="wrap flex h-16 items-center gap-7 font-semibold">
        <a href="#top" className={`mr-auto flex min-h-11 items-center font-display text-[1.75rem] leading-none ${mode === 'back' ? '' : 'invisible'}`}>{shop.name}</a>
        <a className="link quiet min-w-11 text-center decoration-transparent hover:decoration-current" href="#menu">Menu</a>
        <a className="link quiet min-w-11 text-center decoration-transparent hover:decoration-current" href="#story">Story</a>
        <a className="link quiet min-w-11 text-center decoration-transparent hover:decoration-current" href="#visit">Visit</a>
      </nav>
    </header>
  )
}
