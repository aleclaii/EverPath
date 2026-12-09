import {useEffect, useRef, type ReactNode} from 'react'
import {useGame} from '../app/GameContext.tsx'
import {Icon} from './Icon.tsx'
import {Label} from './components.tsx'

/** A native modal dialog that closes on Escape, the close button, or a click on the backdrop. */
export function Modal({title, children, className = '', heading = true, onClose}: {title: string; children: ReactNode; className?: string; heading?: boolean; onClose?: () => void}) {
  const {close: closeDialog} = useGame()
  const close = onClose ?? closeDialog
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = ref.current
    const previousFocus = document.activeElement as HTMLElement | null
    const overflow = document.body.style.overflow
    dialog?.showModal()
    document.body.style.overflow = 'hidden'
    return () => {
      dialog?.close()
      document.body.style.overflow = overflow
      previousFocus?.focus()
    }
  }, [])

  const closeOnBackdrop = (e: React.MouseEvent) => {
    if (e.target !== ref.current) return
    const r = ref.current.getBoundingClientRect()
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) close()
  }

  return (
    <dialog ref={ref} aria-label={title} className={'modal ' + className}
      onCancel={e => { e.preventDefault(); close() }} onClick={closeOnBackdrop}>
      {heading && (
        <div className="modal-head">
          <h2><Label text={title} /></h2>
          <button aria-label="Close dialog" className="icon-btn" onClick={close}><Icon name="x" /></button>
        </div>
      )}
      {children}
    </dialog>
  )
}
