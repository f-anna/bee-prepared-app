import { BatteryHigh, CellSignalFull, WifiHigh } from '@phosphor-icons/react'
import { format } from 'date-fns'
import { useEffect, useState, type ReactNode } from 'react'
import { Toaster } from '../ui/overlays'

/**
 * On a desktop the app sits in a phone-sized frame for presenting.
 * On an actual phone (narrow viewport) the frame disappears and the app is full-bleed.
 */
export function PhoneFrame({ children }: { children: ReactNode }) {
  const [now, setNow] = useState(new Date())
  useEffect(() => {
    const t = window.setInterval(() => setNow(new Date()), 30_000)
    return () => window.clearInterval(t)
  }, [])

  return (
    <div className="flex h-full items-center justify-center min-[520px]:p-6">
      <div
        className="relative flex h-full w-full flex-col overflow-hidden bg-wax min-[520px]:h-[844px] min-[520px]:max-h-[calc(100vh-3rem)] min-[520px]:w-[390px] min-[520px]:rounded-[52px] min-[520px]:border-[10px] min-[520px]:border-[var(--bezel)] min-[520px]:shadow-[0_30px_80px_-20px_rgb(59_36_16/0.55)]"
      >
        {/* fake status bar, only inside the desktop frame */}
        <div className="hidden h-11 shrink-0 items-center justify-between px-7 text-sm font-bold text-propolis min-[520px]:flex" aria-hidden>
          <span className="tabular">{format(now, 'HH:mm')}</span>
          <span className="absolute left-1/2 top-2 h-7 w-28 -translate-x-1/2 rounded-full bg-[var(--bezel)]" />
          <span className="flex items-center gap-1">
            <CellSignalFull size={16} weight="fill" />
            <WifiHigh size={16} weight="bold" />
            <BatteryHigh size={20} weight="fill" />
          </span>
        </div>
        <div className="relative flex min-h-0 flex-1 flex-col">
          {children}
          <div id="overlay-root" className="pointer-events-none absolute inset-0 z-40 [&>*]:pointer-events-auto" />
          <Toaster />
        </div>
      </div>
    </div>
  )
}
