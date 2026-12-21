import manifest from '../generated/images.json'
import type { CSSProperties, Ref } from 'react'

type Name = keyof typeof manifest
type Props = { name: string; alt: string; sizes: string; className?: string; style?: CSSProperties; eager?: boolean; ref?: Ref<HTMLImageElement>; max?: number }

export const src = (name: string, want: number, ext = 'webp') => {
  const m = manifest[name as Name]
  return `/img/${name}-${m.widths.find((w) => w >= want) ?? m.widths.at(-1)}.${ext}?${m.hash}`
}

/** A layer trimmed to its contents, for the pickers. */
export function Thumb({ name, className }: { name: string; className?: string }) {
  const h = manifest[name as Name].hash
  return (
    <picture className="contents">
      <source type="image/avif" srcSet={`/img/thumb-${name}.avif?${h}`} />
      <img src={`/img/thumb-${name}.webp?${h}`} width={228} height={228} alt="" className={className} loading="lazy" decoding="async" />
    </picture>
  )
}

export function Img({ name, alt, sizes, className, style, eager, ref, max = 9999 }: Props) {
  const m = manifest[name as Name]
  const ws = m.widths.filter((w) => w <= max)
  const set = (ext: string) => ws.map((w) => `/img/${name}-${w}.${ext}?${m.hash} ${w}w`).join(', ')
  return (
    <picture className="contents">
      <source type="image/avif" srcSet={set('avif')} sizes={sizes} />
      <img ref={ref} src={`/img/${name}-${ws[0]}.webp?${m.hash}`} srcSet={set('webp')} sizes={sizes} width={m.w} height={m.h} alt={alt}
        className={className} style={style} loading={eager ? 'eager' : 'lazy'} decoding="async" fetchPriority={eager ? 'high' : undefined} />
    </picture>
  )
}
