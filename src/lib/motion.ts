import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useSyncExternalStore } from 'react'

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger)
  ScrollTrigger.config({ ignoreMobileResize: true })
}
export { gsap, ScrollTrigger }

const Q = '(prefers-reduced-motion: reduce)'
export const reduced = () => typeof window !== 'undefined' && matchMedia(Q).matches
export const useReduced = () =>
  useSyncExternalStore((f) => { const m = matchMedia(Q); m.addEventListener('change', f); return () => m.removeEventListener('change', f) }, reduced, () => false)
