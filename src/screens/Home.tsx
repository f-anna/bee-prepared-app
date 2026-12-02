import { addDays, format, isSameDay, isToday, startOfDay, startOfWeek } from 'date-fns'
import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import { ClassRow } from '../components/ClassRow'
import { Bee } from '../components/focus/Bee'
import { HiveCard } from '../components/hive/HiveCard'
import { TaskRow } from '../components/TaskRow'
import { cx, SectionTitle } from '../components/ui/controls'
import { classOccursOn, minutesOf, tasksOn } from '../lib/model'
import { useCurrentSemester } from '../lib/selectors'
import { useStore } from '../store/useStore'

export function Avatar({ name, size = 48 }: { name: string; size?: number }) {
  return (
    <span
      className="flex shrink-0 items-center justify-center rounded-full bg-propolis font-bold text-wax"
      style={{ width: size, height: size, fontSize: size * 0.42 }}
      aria-hidden
    >
      {name.slice(0, 1).toUpperCase()}
    </span>
  )
}

export function Home() {
  const user = useStore((s) => s.user)
  const tasks = useStore((s) => s.tasks)
  const classes = useStore((s) => s.classes)
  const weekStartsOn = useStore((s) => s.settings.weekStartsOn)
  const semester = useCurrentSemester()
  const [selected, setSelected] = useState(() => startOfDay(new Date()))

  const days = useMemo(() => {
    const start = startOfWeek(new Date(), { weekStartsOn })
    return Array.from({ length: 7 }, (_, i) => addDays(start, i))
  }, [weekStartsOn])

  const dayTasks = tasksOn(tasks, selected)
  const open = dayTasks.filter((t) => !t.done).length
  const dayClasses = classes
    .filter((c) => classOccursOn(c, selected, semester))
    .sort((a, b) => a.start.localeCompare(b.start))

  const now = new Date()
  const nowMin = now.getHours() * 60 + now.getMinutes()
  const isNow = (start: string, duration: number) =>
    isToday(selected) && minutesOf(start) <= nowMin && nowMin < minutesOf(start) + duration

  const dayName = isToday(selected) ? 'today' : `on ${format(selected, 'EEEE')}`

  return (
    <div className="px-5 pt-[max(1rem,env(safe-area-inset-top))]">
      <header className="flex items-center justify-between gap-4 pt-2">
        <div>
          <p className="text-base text-bark">Hi {user.name}!</p>
          <h1 className="text-2xl font-bold">
            {open === 0 ? `Nothing left ${dayName}` : `${open} ${open === 1 ? 'task' : 'tasks'} ${dayName}`}
          </h1>
        </div>
        <Link to="/profile" aria-label="Your profile" className="rounded-full">
          <Avatar name={user.name} />
        </Link>
      </header>

      <div className="mt-5">
        <HiveCard />
      </div>

      {/* week strip: a bee marks days that have open tasks */}
      <div role="radiogroup" aria-label="Choose a day" className="mt-5 grid grid-cols-7 gap-1.5">
        {days.map((d) => {
          const active = isSameDay(d, selected)
          const busy = tasksOn(tasks, d).some((t) => !t.done)
          return (
            <button
              key={d.toISOString()}
              type="button"
              role="radio"
              aria-checked={active}
              aria-label={`${format(d, 'EEEE d MMMM')}${busy ? ', has tasks' : ''}`}
              onClick={() => setSelected(startOfDay(d))}
              className={cx(
                'relative flex h-16 flex-col items-center justify-center rounded-full border-2 transition-colors',
                active ? 'border-honey bg-honey text-on-honey' : 'border-line text-propolis hover:bg-comb',
                isToday(d) && !active && 'border-propolis',
              )}
            >
              <span className={cx('text-xs', active ? 'font-bold' : 'text-bark')}>{format(d, 'EEE')}</span>
              <span className="text-base font-bold tabular">{format(d, 'd')}</span>
              {busy && <Bee size={20} className="absolute -right-1 -top-2.5" />}
            </button>
          )
        })}
      </div>

      <SectionTitle>Tasks</SectionTitle>
      {dayTasks.length ? (
        <ul className="flex flex-col gap-2">
          {dayTasks.map((t) => (
            <TaskRow key={t.id} task={t} />
          ))}
        </ul>
      ) : (
        <p className="rounded-card border border-dashed border-line px-4 py-5 text-base text-bark">
          Nothing due {dayName}.
          <br />
          Use the + button to add a task.
        </p>
      )}

      <SectionTitle>Classes</SectionTitle>
      {dayClasses.length ? (
        <ul className="-mx-3 flex flex-col">
          {dayClasses.map((c) => (
            <ClassRow key={c.id} cls={c} now={isNow(c.start, c.duration)} />
          ))}
        </ul>
      ) : (
        <p className="rounded-card border border-dashed border-line px-4 py-5 text-base text-bark">
          No classes {dayName}.
        </p>
      )}
    </div>
  )
}
