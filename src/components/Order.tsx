import { useEffect, useRef } from 'react'

/** Demo stand-in for an ordering system. `what` is null when closed. */
export function Order({ what, onClose }: { what: string | null; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => { const d = ref.current!; if (what !== null && !d.open) d.showModal(); if (what === null && d.open) d.close() }, [what])
  return (
    <dialog ref={ref} onClose={onClose} onClick={(e) => e.target === e.currentTarget && ref.current!.close()} aria-labelledby="order-title"
      className="m-0 mt-auto w-full max-w-none bg-butter p-0 text-cocoa sm:m-auto sm:max-w-[34rem]">
      <div className="p-6 pb-8 sm:p-10">
        <h2 id="order-title" className="text-[2.75rem] sm:text-[3.5rem]">Nobody is scooping this one</h2>
        {what && <p className="mt-5 font-semibold">{what}.</p>}
        <p className="mt-4">This shop is a concept, so nothing has been ordered and nothing will melt.</p>
        <button type="button" className="btn mt-7 max-sm:w-full" onClick={() => ref.current!.close()}>{what ? 'Back to the sundae' : 'Back to the shop'}</button>
      </div>
    </dialog>
  )
}
