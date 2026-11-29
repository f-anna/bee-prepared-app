import {
  differenceInCalendarDays,
  format,
  getISODay,
  isSameDay,
  parseISO,
  startOfDay,
  subDays,
} from 'date-fns'
import type { ClassSession, FocusSession, Reminder, Semester, Task } from '../data/types'

/* ---------------------------------------------------------------- semesters */

export function currentSemester(semesters: Semester[], today = new Date()): Semester | undefined {
  const t = startOfDay(today)
  const inside = semesters.find((s) => parseISO(s.start) <= t && t <= parseISO(s.end))
  if (inside) return inside
  return [...semesters].sort((a, b) => b.start.localeCompare(a.start))[0]
}

/** Teaching week number, 1-based, from the semester start. */
export function semesterWeek(semester: Semester, date: Date) {
  return Math.floor(differenceInCalendarDays(date, parseISO(semester.start)) / 7) + 1
}

export function inSemester(semester: Semester, date: Date) {
  const d = startOfDay(date)
  return parseISO(semester.start) <= d && d <= parseISO(semester.end)
}

/* ---------------------------------------------------------------- classes */

export function classOccursOn(cls: ClassSession, date: Date, semester: Semester | undefined) {
  if (!semester || !inSemester(semester, date)) return false
  if (getISODay(date) !== cls.weekday) return false
  if (cls.repeat === 'weekly') return true
  const odd = semesterWeek(semester, date) % 2 === 1
  return cls.repeat === 'odd' ? odd : !odd
}

export function minutesOf(hhmm: string) {
  const [h, m] = hhmm.split(':').map(Number)
  return h * 60 + m
}

export function endTime(cls: ClassSession) {
  const end = minutesOf(cls.start) + cls.duration
  return `${String(Math.floor(end / 60)).padStart(2, '0')}:${String(end % 60).padStart(2, '0')}`
}

/* ---------------------------------------------------------------- tasks */

export const tasksOn = (tasks: Task[], date: Date) =>
  tasks.filter((t) => isSameDay(parseISO(t.due), date)).sort((a, b) => a.due.localeCompare(b.due))

export const isOverdue = (t: Task, now = new Date()) => !t.done && parseISO(t.due) < now

export function progress(tasks: Task[]) {
  const done = tasks.filter((t) => t.done).length
  return { done, total: tasks.length, pct: tasks.length ? Math.round((done / tasks.length) * 100) : 0 }
}

/* ---------------------------------------------------------------- reminders */

export function reminderLabel(r: Reminder) {
  const unit = r.amount === 1 ? r.unit.slice(0, -1) : r.unit
  return `${r.amount} ${unit} before`
}

export function remindersLabel(rs: Reminder[]) {
  if (rs.length === 0) return 'No reminders'
  return rs.map(reminderLabel).join(', ')
}

/* ---------------------------------------------------------------- focus */

export function focusStats(sessions: FocusSession[], goalMinutes: number, today = new Date()) {
  const byDay = new Map<string, { minutes: number; count: number }>()
  for (const s of sessions) {
    const key = format(parseISO(s.endedAt), 'yyyy-MM-dd')
    const cur = byDay.get(key) ?? { minutes: 0, count: 0 }
    byDay.set(key, { minutes: cur.minutes + s.minutes, count: cur.count + 1 })
  }
  const key = (d: Date) => format(d, 'yyyy-MM-dd')
  const todayStats = byDay.get(key(today)) ?? { minutes: 0, count: 0 }

  let jars = 0
  for (const v of byDay.values()) if (v.minutes >= goalMinutes) jars++

  // streak: consecutive days with focus, counting today only if it has focus already
  let streak = 0
  let d = todayStats.minutes > 0 ? today : subDays(today, 1)
  while ((byDay.get(key(d))?.minutes ?? 0) > 0) {
    streak++
    d = subDays(d, 1)
  }

  return {
    todayMinutes: todayStats.minutes,
    todaySessions: todayStats.count,
    goalPct: Math.min(100, Math.round((todayStats.minutes / goalMinutes) * 100)),
    jars,
    streak,
  }
}

export function formatMinutes(min: number) {
  const h = Math.floor(min / 60)
  const m = min % 60
  if (h === 0) return `${m} min`
  if (m === 0) return `${h} h`
  return `${h} h ${m} min`
}

export const formatTime = (iso: string) => format(parseISO(iso), 'HH:mm')
