import { motion, useReducedMotion } from 'motion/react'
import { useEffect } from 'react'
import { useNavigate } from 'react-router'
import { Bee } from '../components/focus/Bee'
import { LogoPlaceholder } from '../components/LogoPlaceholder'
import { useStore } from '../store/useStore'

/** Module-level flag: the splash plays once per page load. */
export const splashSeen = { current: false }

export function Splash() {
  const navigate = useNavigate()
  const signedIn = useStore((s) => s.signedIn)
  const reduce = useReducedMotion()
  const go = () => {
    splashSeen.current = true
    navigate(signedIn ? '/' : '/login', { replace: true })
  }

  useEffect(() => {
    const t = window.setTimeout(go, reduce ? 900 : 2200)
    return () => window.clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <button
      type="button"
      onClick={go}
      aria-label="Bee Prepared is loading. Tap to continue"
      className="relative flex flex-1 flex-col items-center justify-center gap-8 overflow-hidden bg-honey text-on-honey"
    >
      <h1 className="text-center font-brand text-[3.25rem] leading-[0.95]">
        Bee
        <br />
        Prepared
      </h1>
      <div className="relative">
        <LogoPlaceholder size={132} />
        {/* the one orchestrated moment: a bee loops in and lands on the comb */}
        <motion.div
          className="absolute -right-6 -top-8"
          initial={reduce ? false : { x: -220, y: 160, rotate: -20, opacity: 0 }}
          animate={{ x: [ -220, 40, -60, 0 ], y: [160, 40, -40, 0], rotate: [-20, 10, -8, 0], opacity: 1 }}
          transition={{ duration: 1.6, ease: 'easeInOut', times: [0, 0.4, 0.75, 1] }}
        >
          <Bee size={52} />
        </motion.div>
      </div>
      <p className="absolute bottom-10 text-sm font-medium">Plan your semester one cell at a time</p>
    </button>
  )
}
