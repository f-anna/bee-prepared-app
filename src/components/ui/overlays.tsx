import { X } from '@phosphor-icons/react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useEffect, useRef, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { useUi } from '../../store/useStore'
import { IconButton } from './controls'

/** Overlays render into the phone frame, not the browser window. */
function Portal({ children }: { children: ReactNode }) {
  const el = document.getElementById('overlay-root')
  return el ? createPortal(children, el) : null
}

const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])'

/** Focus trap + Esc to close + focus restore. */
function useDialogBehaviour(open: boolean, onClose: () => void) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const prev = document.activeElement as HTMLElement | null
    const node = ref.current
    const t = window.setTimeout(() => {
      const first = node?.querySelector<HTMLElement>('[data-autofocus]') ?? node?.querySelector<HTMLElement>(FOCUSABLE)
      first?.focus()
    }, 50)
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation()
        onClose()
      }
      if (e.key === 'Tab' && node) {
        const items = [...node.querySelectorAll<HTMLElement>(FOCUSABLE)]
        if (!items.length) return
        const first = items[0]
        const last = items[items.length - 1]
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault()
          last.focus()
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault()
          first.focus()
        }
      }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      window.clearTimeout(t)
      document.removeEventListener('keydown', onKey)
      prev?.focus?.()
    }
  }, [open, onClose])
  return ref
}

export function Sheet({
  open,
  onClose,
  title,
  children,
}: {
  open: boolean
  onClose: () => void
  title: string
  children: ReactNode
}) {
  const ref = useDialogBehaviour(open, onClose)
  const reduce = useReducedMotion()
  return (
    <Portal>
      <AnimatePresence>
        {open && (
          <div className="absolute inset-0 z-40 flex flex-col justify-end">
            <motion.div
              className="absolute inset-0 bg-[rgb(var(--shadow)/0.45)]"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onClose}
            />
            <motion.div
              ref={ref}
              role="dialog"
              aria-modal="true"
              aria-label={title}
              className="relative flex max-h-[92%] flex-col rounded-t-sheet bg-wax shadow-sheet"
              initial={reduce ? { opacity: 0 } : { y: '100%' }}
              animate={reduce ? { opacity: 1 } : { y: 0 }}
              exit={reduce ? { opacity: 0 } : { y: '100%' }}
              transition={{ type: 'spring', damping: 32, stiffness: 340 }}
            >
              <div className="mx-auto mt-2.5 h-1.5 w-10 rounded-full bg-line" aria-hidden />
              <div className="flex items-center justify-between px-5 pb-1 pt-2">
                <h2 className="text-xl font-bold">{title}</h2>
                <IconButton label="Close" onClick={onClose} className="-mr-2">
                  <X size={22} />
                </IconButton>
              </div>
              <div className="no-scrollbar overflow-y-auto px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))]">{children}</div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </Portal>
  )
}

export function Dialog({
  open,
  onClose,
  title,
  children,
  actions,
}: {
  open: boolean
  onClose: () => void
  title: string
  children: ReactNode
  actions: ReactNode
}) {
  const ref = useDialogBehaviour(open, onClose)
  return (
    <Portal>
      <AnimatePresence>
        {open && (
          <div className="absolute inset-0 z-50 flex items-center justify-center p-6">
            <motion.div
              className="absolute inset-0 bg-[rgb(var(--shadow)/0.5)]"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onClose}
            />
            <motion.div
              ref={ref}
              role="alertdialog"
              aria-modal="true"
              aria-labelledby="dialog-title"
              className="relative w-full rounded-card bg-wax p-6 shadow-sheet"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
            >
              <h2 id="dialog-title" className="text-xl font-bold">
                {title}
              </h2>
              <div className="mt-2 text-base text-bark">{children}</div>
              <div className="mt-6 flex flex-col gap-2">{actions}</div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </Portal>
  )
}

export function Toaster() {
  const toast = useUi((s) => s.toast)
  useEffect(() => {
    if (!toast) return
    const t = window.setTimeout(() => useUi.setState({ toast: null }), 2600)
    return () => window.clearTimeout(t)
  }, [toast])
  return (
    <div aria-live="polite" className="pointer-events-none absolute inset-x-0 top-[max(3.25rem,env(safe-area-inset-top))] z-[60] flex justify-center px-4">
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="rounded-full bg-propolis px-5 py-3 text-sm font-bold text-wax shadow-float"
          >
            {toast.text}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
