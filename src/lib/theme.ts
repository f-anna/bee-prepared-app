import { useEffect } from 'react'
import { useStore } from '../store/useStore'

/** Applies the Light/Dark setting onto <html data-theme>. */
export function useApplyTheme() {
  const theme = useStore((s) => s.settings.theme)
  useEffect(() => {
    const dark = theme === 'dark'
    document.documentElement.dataset.theme = dark ? 'dark' : 'light'
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#1F150B' : '#F5B301')
  }, [theme])
}

/** Tailwind needs literal class names, so subject colors map through this table. */
export const meadow = {
  clover: { tint: 'bg-[var(--clover)]', ink: 'var(--clover-ink)' },
  lavender: { tint: 'bg-[var(--lavender)]', ink: 'var(--lavender-ink)' },
  sky: { tint: 'bg-[var(--sky)]', ink: 'var(--sky-ink)' },
  sage: { tint: 'bg-[var(--sage)]', ink: 'var(--sage-ink)' },
  poppy: { tint: 'bg-[var(--poppy)]', ink: 'var(--poppy-ink)' },
  apricot: { tint: 'bg-[var(--apricot)]', ink: 'var(--apricot-ink)' },
} as const
