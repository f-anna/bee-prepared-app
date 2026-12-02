import { CaretDown, CaretLeft, CaretRight, ChalkboardTeacher, ListChecks } from '@phosphor-icons/react'
import {
  addDays,
  addMonths,
  addWeeks,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  isToday,
  parseISO,
  startOfDay,
  startOfMonth,
  startOfWeek,
} from 'date-fns'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router'
import { TaskRow } from '../components/TaskRow'
import { IconButton, Segmented, cx } from '../components/ui/controls'
import { CLASS_TYPES, TASK_TYPES, type CalendarView } from '../data/types'
import { classOccursOn, endTime, minutesOf, periodOn, tasksOn, teachingWeek } from '../lib/model'
import { useCurrentSemester } from '../lib/selectors'
import { meadow } from '../lib/theme'
import { useStore } from '../store/useStore'

type Layer = 'tasks' | 'classes'

const HOUR_PX = 56
const FIRST_HOUR = 7
const LAST_HOUR = 24

export function Calendar() {
  const defaultView = useStore((s) => s.settings.defaultCalendarView)
  const weekStartsOn = useStore((s) => s.settings.weekStartsOn)
  const semester = useCurrentSemester()
  const [view, setView] = useState<CalendarView>(defaultView)
  const [layer, setLayer] = useState<Layer>('classes')
  const [cursor, setCursor] = useState(() => startOfDay(new Date()))

  const step = (dir: 1 | -1) =>
    setCursor((c) => (view === 'day' ? addDays(c, dir) : view === 'week' ? addWeeks(c, dir) : addMonths(c, dir)))

  const period = semester ? periodOn(semester, cursor) : null
  const week = semester && period === 'study' ? teachingWeek(semester, cursor) : null

  const days = useMemo(() => {
    if (view === 'day') return [cursor]
    const start = startOfWeek(cursor, { weekStartsOn })
    return Array.from({ length: 7 }, (_, i) => addDays(start, i))
  }, [cursor, view, weekStartsOn])

  const periodLabel =
    view === 'day' ? format(cursor, 'EEEE d MMMM') : view === 'week' ? `${format(days[0], 'd MMM')} to ${format(days[6], 'd MMM')}` : format(cursor, 'MMMM yyyy')

  return (
    <div className="flex flex-col pt-[max(1rem,env(safe-area-inset-top))]">
      <div className="px-5">
        <div className="flex items-center justify-between gap-2 pt-2">
          <DateJump value={cursor} onPick={setCursor} />
          {/* tasks / classes toggle from the wireframe, as two clear icon+label options */}
          <Segmented<Layer>
            label="Show in calendar"
            size="sm"
            value={layer}
            onChange={setLayer}
            options={[
              { id: 'classes', label: 'Classes', icon: <ChalkboardTeacher size={18} weight="bold" /> },
              { id: 'tasks', label: 'Tasks', icon: <ListChecks size={18} weight="bold" /> },
            ]}
          />
        </div>
        <div className="mt-1 flex items-center gap-2 text-sm text-bark">
          {week ? (
            <>
              <span>Week {week}</span>
              <span className="rounded-md bg-propolis px-2 py-0.5 text-xs font-bold text-wax">Study · {week % 2 ? 'Odd' : 'Even'}</span>
            </>
          ) : period === 'break' ? (
            <span className="rounded-md bg-comb-strong px-2 py-0.5 text-xs font-bold text-propolis">Break</span>
          ) : period === 'exam' ? (
            <span className="rounded-md bg-honey px-2 py-0.5 text-xs font-bold text-on-honey">Exam period</span>
          ) : (
            <span>Outside the semester</span>
          )}
        </div>

        <Segmented<CalendarView>
          label="Calendar view"
          className="mt-4"
          value={view}
          onChange={setView}
          options={[
            { id: 'day', label: 'Day' },
            { id: 'week', label: 'Week' },
            { id: 'month', label: 'Month' },
          ]}
        />

        <div className="mt-3 flex items-center justify-between">
          <IconButton label={`Previous ${view}`} onClick={() => step(-1)}>
            <CaretLeft size={22} />
          </IconButton>
          <button
            type="button"
            onClick={() => setCursor(startOfDay(new Date()))}
            className="rounded-control px-3 py-2 text-base font-bold hover:bg-comb"
            aria-label={`${periodLabel}. Jump to today`}
          >
            {periodLabel}
          </button>
          <IconButton label={`Next ${view}`} onClick={() => step(1)}>
            <CaretRight size={22} />
          </IconButton>
        </div>
      </div>

      {view === 'month' ? (
        <MonthGrid
          cursor={cursor}
          layer={layer}
          weekStartsOn={weekStartsOn}
          onPick={(d) => {
            setCursor(d)
            setView('day')
          }}
        />
      ) : layer === 'tasks' ? (
        <TaskAgenda days={days} />
      ) : (
        <TimeGrid days={days} layer={layer} onPickDay={(d) => { setCursor(d); setView('day') }} />
      )}
    </div>
  )
}

/* ---------------------------------------------------------------- jump to a date */

/** The month title doubles as a date picker, so far-off dates are one tap away. */
function DateJump({ value, onPick }: { value: Date; onPick: (d: Date) => void }) {
  const input = useRef<HTMLInputElement>(null)
  const open = () => {
    const el = input.current
    if (!el) return
    try {
      el.showPicker()
    } catch {
      el.focus()
      el.click()
    }
  }
  return (
    <h1 className="relative">
      <button
        type="button"
        onClick={open}
        className="-mx-1 flex items-center gap-0.5 whitespace-nowrap rounded-control px-1 py-1 text-[1.375rem] font-bold hover:bg-comb"
        aria-label={`${format(value, 'MMMM yyyy')}. Choose a date`}
      >
        {format(value, 'MMM yyyy')}
        <CaretDown size={14} weight="bold" className="shrink-0 text-bark" aria-hidden />
      </button>
      <input
        ref={input}
        type="date"
        tabIndex={-1}
        aria-hidden
        className="pointer-events-none absolute bottom-0 left-0 h-px w-px opacity-0"
        value={format(value, 'yyyy-MM-dd')}
        onChange={(e) => e.target.value && onPick(startOfDay(parseISO(e.target.value)))}
      />
    </h1>
  )
}

/* ---------------------------------------------------------------- week / day */

function TimeGrid({ days, layer, onPickDay }: { days: Date[]; layer: Layer; onPickDay: (d: Date) => void }) {
  const classes = useStore((s) => s.classes)
  const tasks = useStore((s) => s.tasks)
  const subjects = useStore((s) => s.subjects)
  const semester = useCurrentSemester()
  const scroller = useRef<HTMLDivElement>(null)
  const single = days.length === 1

  const now = new Date()
  const nowMin = now.getHours() * 60 + now.getMinutes()
  const showNow = days.some((d) => isToday(d))

  useEffect(() => {
    // the grid scrolls with the page; bring 8:00 near the top on first render
    scroller.current?.closest('main')?.scrollTo({ top: 0 })
  }, [])

  const hours = Array.from({ length: LAST_HOUR - FIRST_HOUR }, (_, i) => FIRST_HOUR + i)
  const top = (min: number) => ((min - FIRST_HOUR * 60) / 60) * HOUR_PX

  return (
    <div className="mt-2" ref={scroller}>
      {/* day header */}
      <div className="sticky top-0 z-10 flex border-b border-line bg-wax/95 pl-10 pr-2 backdrop-blur">
        {days.map((d) => (
          <button
            key={d.toISOString()}
            type="button"
            onClick={() => onPickDay(d)}
            disabled={single}
            className="flex flex-1 flex-col items-center py-2 disabled:cursor-default"
            aria-label={single ? undefined : `Open ${format(d, 'EEEE d MMMM')}`}
          >
            <span className="text-xs text-bark">{format(d, single ? 'EEEE' : 'EEE')}</span>
            <span
              className={cx(
                'mt-0.5 flex size-8 items-center justify-center rounded-full text-base font-bold tabular',
                isToday(d) && 'bg-honey text-on-honey',
              )}
            >
              {format(d, 'd')}
            </span>
          </button>
        ))}
      </div>

      <div className="relative mt-3 pr-2" style={{ height: hours.length * HOUR_PX }}>
        {hours.map((h) => (
          <div key={h} className="absolute inset-x-0 flex" style={{ top: top(h * 60) }} aria-hidden>
            <span className="-mt-2 w-10 pr-2 text-right text-xs text-bark tabular">{h}</span>
            <span className="flex-1 border-t border-line" />
          </div>
        ))}

        <div className="absolute inset-y-0 left-10 right-2 flex">
          {days.map((d) => {
            const items =
              layer === 'classes'
                ? classes
                    .filter((c) => classOccursOn(c, d, semester))
                    .map((c) => {
                      const sub = subjects.find((s) => s.id === c.subjectId)
                      return {
                        id: c.id,
                        to: `/classes/${c.id}`,
                        start: minutesOf(c.start),
                        len: c.duration,
                        title: sub?.name ?? '',
                        meta: `${CLASS_TYPES.find((t) => t.id === c.type)?.label}, ${c.room}`,
                        color: sub?.color ?? 'sky',
                        done: false,
                        label: `${sub?.name} ${c.type}, ${c.start} to ${endTime(c)}, ${c.room}`,
                      }
                    })
                : tasksOn(tasks, d).map((t) => {
                    const sub = subjects.find((s) => s.id === t.subjectId)
                    const due = parseISO(t.due)
                    const start = Math.min(due.getHours() * 60 + due.getMinutes(), LAST_HOUR * 60 - 45)
                    return {
                      id: t.id,
                      to: `/tasks/${t.id}`,
                      start: Math.max(start - 45, FIRST_HOUR * 60),
                      len: 45,
                      title: t.title,
                      meta: `${TASK_TYPES.find((x) => x.id === t.type)?.label}, due ${format(due, 'HH:mm')}`,
                      color: sub?.color ?? 'sky',
                      done: t.done,
                      label: `${t.title}, ${sub?.name}, due ${format(due, 'HH:mm')}${t.done ? ', done' : ''}`,
                    }
                  })

            return (
              <div key={d.toISOString()} className="relative flex-1 border-l border-line/60 first:border-l-0">
                {items.map((it) => (
                  <Link
                    key={it.id}
                    to={it.to}
                    aria-label={it.label}
                    className={cx(
                      'absolute inset-x-0.5 overflow-hidden rounded-lg border-l-4 px-1.5 py-1 text-propolis transition-[filter] hover:brightness-95',
                      meadow[it.color].tint,
                      it.done && 'opacity-60',
                    )}
                    style={{ top: top(it.start) + 1, height: Math.max(26, (it.len / 60) * HOUR_PX - 2), borderLeftColor: meadow[it.color].ink }}
                  >
                    <span lang="en" className={cx('block font-bold leading-tight', single ? 'text-sm' : 'text-[11px] [hyphens:auto] [overflow-wrap:anywhere]')}>
                      {it.title}
                    </span>
                    {(single || it.len >= 60) && (
                      <span className={cx('block leading-tight text-propolis/80', single ? 'text-xs' : 'truncate text-[10px]')}>{single ? it.meta : it.meta.split(', ').pop()}</span>
                    )}
                  </Link>
                ))}
              </div>
            )
          })}
        </div>

        {showNow && nowMin >= FIRST_HOUR * 60 && (
          <div className="pointer-events-none absolute left-0 right-0 z-[5] flex items-center" style={{ top: top(nowMin) }} aria-label={`Now, ${format(now, 'HH:mm')}`}>
            <span className="ml-6 size-0 border-y-[6px] border-l-[9px] border-y-transparent border-l-now" />
            <span className="h-0.5 flex-1 bg-now" />
          </div>
        )}
      </div>
    </div>
  )
}

/* ---------------------------------------------------------------- tasks: agenda */

/** Tasks are deadlines, not time blocks, so they read better as a day-by-day list. */
function TaskAgenda({ days }: { days: Date[] }) {
  const tasks = useStore((s) => s.tasks)
  return (
    <div className="mt-2 px-5">
      {days.map((d) => {
        const list = tasksOn(tasks, d)
        return (
          <section key={d.toISOString()} className="border-t border-line py-3">
            <h2 className="mb-2 flex items-center gap-2 text-base font-bold">
              <span className={cx('flex size-8 items-center justify-center rounded-full tabular', isToday(d) && 'bg-honey text-on-honey')}>
                {format(d, 'd')}
              </span>
              {format(d, 'EEEE')}
              {isToday(d) && <span className="text-sm font-normal text-bark">today</span>}
            </h2>
            {list.length ? (
              <ul className="flex flex-col gap-2">
                {list.map((t) => (
                  <TaskRow key={t.id} task={t} />
                ))}
              </ul>
            ) : (
              <p className="pl-10 text-sm text-bark">Nothing due</p>
            )}
          </section>
        )
      })}
    </div>
  )
}

/* ---------------------------------------------------------------- month */

function MonthGrid({ cursor, layer, weekStartsOn, onPick }: { cursor: Date; layer: Layer; weekStartsOn: 0 | 1; onPick: (d: Date) => void }) {
  const classes = useStore((s) => s.classes)
  const tasks = useStore((s) => s.tasks)
  const subjects = useStore((s) => s.subjects)
  const semester = useCurrentSemester()

  const start = startOfWeek(startOfMonth(cursor), { weekStartsOn })
  const end = endOfWeek(endOfMonth(cursor), { weekStartsOn })
  const days: Date[] = []
  for (let d = start; d <= end; d = addDays(d, 1)) days.push(d)

  return (
    <div className="mt-2 px-3">
      <div className="grid grid-cols-7 text-center text-xs text-bark" aria-hidden>
        {days.slice(0, 7).map((d) => (
          <span key={d.toISOString()} className="py-1">
            {format(d, 'EEEEE')}
          </span>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {days.map((d) => {
          const colors =
            layer === 'tasks'
              ? tasksOn(tasks, d).map((t) => ({ c: subjects.find((s) => s.id === t.subjectId)?.color ?? 'sky', done: t.done }))
              : classes.filter((c) => classOccursOn(c, d, semester)).map((c) => ({ c: subjects.find((s) => s.id === c.subjectId)?.color ?? 'sky', done: false }))
          const inMonth = isSameMonth(d, cursor)
          return (
            <button
              key={d.toISOString()}
              type="button"
              onClick={() => onPick(d)}
              aria-label={`${format(d, 'EEEE d MMMM')}, ${colors.length} ${layer}`}
              className={cx(
                'flex h-16 flex-col items-center rounded-control pt-1.5 transition-colors hover:bg-comb',
                !inMonth && 'opacity-40',
                isSameDay(d, cursor) && 'bg-comb',
              )}
            >
              <span
                className={cx(
                  'flex size-7 items-center justify-center rounded-full text-sm font-bold tabular',
                  isToday(d) && 'bg-honey text-on-honey',
                )}
              >
                {format(d, 'd')}
              </span>
              <span className="mt-1 flex max-w-full flex-wrap justify-center gap-0.5 px-1" aria-hidden>
                {colors.slice(0, 4).map((x, i) => (
                  <span
                    key={i}
                    className="size-1.5 rounded-full"
                    style={{ background: meadow[x.c].ink, opacity: x.done ? 0.4 : 1 }}
                  />
                ))}
              </span>
            </button>
          )
        })}
      </div>
      <p className="mt-3 px-2 text-sm text-bark">Choose a day to see its {layer}.</p>
    </div>
  )
}
