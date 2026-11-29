import { CalendarBlank, House, Plus, Timer, Hexagon } from '@phosphor-icons/react'
import { useEffect, useRef } from 'react'
import { matchPath, NavLink, Outlet, useLocation } from 'react-router'
import { useUi, type AddContext } from '../../store/useStore'
import { AddSheet } from '../add/AddSheet'
import { cx } from '../ui/controls'

const tabs = [
  { to: '/', label: 'Home', icon: House, end: true },
  { to: '/calendar', label: 'Calendar', icon: CalendarBlank, end: false },
  { to: '/hives', label: 'Hives', icon: Hexagon, end: false },
  { to: '/focus', label: 'Focus', icon: Timer, end: false },
]

/** What the floating Add button does on each screen. null hides it. */
function addContextFor(path: string): { ctx: AddContext; label: string } | null {
  const subject = matchPath('/subjects/:id', path)
  if (subject) return { ctx: { kind: 'task-or-class', subjectId: subject.params.id }, label: 'Add task or class to this subject' }
  const hive = matchPath('/hives/:id', path)
  if (hive) return { ctx: { kind: 'semester-or-subject', semesterId: hive.params.id }, label: 'Add subject' }
  if (path === '/hives') return { ctx: { kind: 'semester-or-subject' }, label: 'Add semester or subject' }
  if (path === '/' || path === '/calendar') return { ctx: { kind: 'task-or-class' }, label: 'Add task or class' }
  return null
}

export function AppShell() {
  const { pathname } = useLocation()
  const openAdd = useUi((s) => s.openAdd)
  const add = addContextFor(pathname)
  const main = useRef<HTMLElement>(null)

  useEffect(() => {
    main.current?.scrollTo(0, 0)
  }, [pathname])

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <main ref={main} className="no-scrollbar relative min-h-0 flex-1 overflow-y-auto">
        <Outlet />
        {/* room so the FAB never covers the last row */}
        <div className="h-24" aria-hidden />
      </main>

      {add && (
        <button
          type="button"
          onClick={() => openAdd(add.ctx)}
          aria-label={add.label}
          title={add.label}
          className="group absolute bottom-[calc(4.75rem+env(safe-area-inset-bottom))] right-4 z-30 flex size-16 items-center justify-center rounded-full"
        >
          {/* the Add button is a hex cell: adding something adds a cell to the hive */}
          <svg viewBox="0 0 64 64" className="absolute inset-0 size-full drop-shadow-[0_6px_10px_rgb(var(--shadow)/0.35)] transition-transform group-active:scale-95" aria-hidden>
            <path d="M32 2 58 17v30L32 62 6 47V17Z" fill="var(--honey)" stroke="var(--honey-deep)" strokeWidth="2.5" strokeLinejoin="round" />
          </svg>
          <Plus size={28} weight="bold" className="relative text-on-honey" />
        </button>
      )}

      <nav
        aria-label="Main"
        className="relative z-20 shrink-0 border-t border-line bg-wax pb-[env(safe-area-inset-bottom)]"
      >
        <ul className="flex h-16 items-stretch">
          {tabs.map(({ to, label, icon: Icon, end }) => (
            <li key={to} className="flex-1">
              <NavLink
                to={to}
                end={end}
                className="group flex h-full flex-col items-center justify-center gap-0.5 rounded-control"
              >
                {({ isActive }) => (
                  <>
                    <span
                      className={cx(
                        'flex h-8 w-14 items-center justify-center rounded-full transition-colors',
                        isActive ? 'bg-honey text-on-honey' : 'text-bark group-hover:text-propolis',
                      )}
                    >
                      <Icon size={22} weight={isActive ? 'fill' : 'regular'} />
                    </span>
                    <span className={cx('text-xs', isActive ? 'font-bold text-propolis' : 'text-bark')}>{label}</span>
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <AddSheet />
    </div>
  )
}
