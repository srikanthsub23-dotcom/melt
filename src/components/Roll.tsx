/** Figures that turn over in place, one column per digit. */
export function Roll({ value }: { value: string }) {
  return (
    <span className="inline-flex" aria-hidden="true">
      {[...value].map((c, i) => /\d/.test(c) ? (
        <span key={value.length - i} className="inline-block h-[1em] w-[0.62em] overflow-hidden leading-none">
          <span className="block transition-transform duration-500 ease-[cubic-bezier(.2,1.3,.4,1)] motion-reduce:transition-none" style={{ transform: `translateY(-${c}em)` }}>
            {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => <span key={n} className="block h-[1em] text-center leading-none">{n}</span>)}
          </span>
        </span>
      ) : <span key={value.length - i} className="inline-block leading-none">{c}</span>)}
    </span>
  )
}
