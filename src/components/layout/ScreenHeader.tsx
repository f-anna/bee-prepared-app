import { ArrowLeft } from '@phosphor-icons/react'
import type { ReactNode } from 'react'
import { useNavigate } from 'react-router'
import { IconButton } from '../ui/controls'

/** Header for pushed screens: back button, title, optional trailing action. */
export function ScreenHeader({ title, action, fallback = '/' }: { title?: string; action?: ReactNode; fallback?: string }) {
  const navigate = useNavigate()
  const back = () => (window.history.state?.idx > 0 ? navigate(-1) : navigate(fallback))
  return (
    <header className="sticky top-0 z-10 flex min-h-14 items-center gap-1 bg-wax/95 px-2 pt-[env(safe-area-inset-top)] backdrop-blur">
      <IconButton label="Back" onClick={back}>
        <ArrowLeft size={24} />
      </IconButton>
      {title && <h1 className="min-w-0 flex-1 truncate text-lg font-bold">{title}</h1>}
      {!title && <div className="flex-1" />}
      {action}
    </header>
  )
}
