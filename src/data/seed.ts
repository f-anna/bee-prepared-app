import { addDays, addWeeks, format, getISODay, setHours, setMinutes, startOfDay, startOfWeek, subDays } from 'date-fns'
import type { ClassSession, FocusSession, Semester, Settings, Subject, Task, TaskType, User } from './types'

/**
 * Demo data, generated relative to the day the app is first opened,
 * so "today" always has something to show.
 */

export interface SeedData {
  user: User
  semesters: Semester[]
  subjects: Subject[]
  tasks: Task[]
  classes: ClassSession[]
  focusSessions: FocusSession[]
}

export const DEFAULT_SETTINGS: Settings = {
  // first launch follows the device; after that the user's choice sticks
  theme: typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light',
  language: 'en',
  defaultCalendarView: 'week',
  defaultClassDuration: 90,
  weekStartsOn: 1,
  defaultReminders: [
    { amount: 1, unit: 'days' },
    { amount: 2, unit: 'hours' },
  ],
  dailyGoalMinutes: 120,
  sounds: true,
  fastTimers: false,
}

const iso = (d: Date) => format(d, 'yyyy-MM-dd')

function semesterName(d: Date) {
  const m = d.getMonth()
  return `${m >= 7 ? 'Autumn' : 'Spring'} ${d.getFullYear()}`
}

export function createSeed(now = new Date()): SeedData {
  const today = startOfDay(now)

  // Current semester: today falls in teaching week 11.
  const curStart = startOfWeek(addWeeks(today, -10), { weekStartsOn: 1 })
  const curEnd = addWeeks(curStart, 15)
  const pastEnd = subDays(curStart, 50)
  const pastStart = addWeeks(pastEnd, -15)

  const semesters: Semester[] = [
    {
      id: 'sem-cur',
      name: semesterName(addWeeks(curStart, 2)),
      start: iso(curStart),
      end: iso(curEnd),
      // next week is a break; the last weeks are the exam period
      periods: [
        { kind: 'break', start: iso(addWeeks(curStart, 11)), end: iso(addDays(addWeeks(curStart, 12), -1)) },
        { kind: 'exam', start: iso(addWeeks(curStart, 14)), end: iso(curEnd) },
      ],
    },
    { id: 'sem-past', name: semesterName(addWeeks(pastStart, 2)), start: iso(pastStart), end: iso(pastEnd) },
  ]

  const subjects: Subject[] = [
    { id: 'sub-analysis', semesterId: 'sem-cur', name: 'Analysis', color: 'sky' },
    { id: 'sub-db', semesterId: 'sem-cur', name: 'Databases', color: 'apricot' },
    { id: 'sub-physics', semesterId: 'sem-cur', name: 'Physics', color: 'sage' },
    { id: 'sub-itsec', semesterId: 'sem-cur', name: 'IT Security', color: 'clover' },
    { id: 'sub-prob', semesterId: 'sem-cur', name: 'Probability Theory', color: 'lavender' },
    { id: 'sub-prog', semesterId: 'sem-past', name: 'Programming 1', color: 'poppy' },
    { id: 'sub-linalg', semesterId: 'sem-past', name: 'Linear Algebra', color: 'sky' },
    { id: 'sub-discrete', semesterId: 'sem-past', name: 'Discrete Mathematics', color: 'sage' },
  ]

  let n = 0
  const at = (dayOffset: number, time: string) => {
    const [h, m] = time.split(':').map(Number)
    return setMinutes(setHours(addDays(today, dayOffset), h), m).toISOString()
  }
  const task = (
    subjectId: string,
    title: string,
    type: TaskType,
    dayOffset: number,
    time: string,
    extra: Partial<Task> = {},
  ): Task => ({
    id: `task-${++n}`,
    subjectId,
    title,
    type,
    due: at(dayOffset, time),
    notes: '',
    done: dayOffset < 0,
    reminders: null,
    focusMinutes: 0,
    ...extra,
  })

  const tasks: Task[] = [
    // today: matches the home page wireframe
    task('sub-analysis', 'Analysis exam', 'exam', 0, '08:00', {
      done: true,
      notes: 'Sequences, limits, continuity. Bring a calculator and student ID.',
      focusMinutes: 340,
      reminders: [
        { amount: 3, unit: 'days' },
        { amount: 1, unit: 'days' },
        { amount: 1, unit: 'hours' },
      ],
    }),
    task('sub-itsec', 'IT security meeting', 'group', 0, '15:30', {
      notes: 'Split the threat model sections. Room E120 or online if it is booked.',
      focusMinutes: 45,
    }),
    task('sub-physics', 'Physics homework', 'homework', 0, '23:59', {
      notes: 'Problem set 7: exercises 3, 5, 8 and 11.',
      focusMinutes: 50,
    }),

    // analysis
    task('sub-analysis', 'Problem set 4', 'homework', -24, '23:59', { focusMinutes: 95 }),
    task('sub-analysis', 'Problem set 5', 'homework', -10, '23:59', { focusMinutes: 80 }),
    task('sub-analysis', 'Problem set 6', 'homework', 6, '23:59'),
    task('sub-analysis', 'Final exam', 'exam', 30, '09:00', {
      notes: 'Everything from the semester. Practice exams are on the course page.',
    }),

    // databases
    task('sub-db', 'ER diagram draft', 'homework', -30, '23:59', { focusMinutes: 60 }),
    task('sub-db', 'SQL quiz', 'exam', -12, '10:00', { focusMinutes: 120 }),
    task('sub-db', 'Normalization exercises', 'homework', -3, '23:59', { focusMinutes: 70 }),
    task('sub-db', 'Group project: schema', 'group', 2, '18:00', {
      notes: 'Finalize the schema with the team before the seminar.',
    }),
    task('sub-db', 'Group project: queries', 'group', 13, '18:00'),
    task('sub-db', 'Midterm', 'exam', 4, '10:00', { reminders: [{ amount: 2, unit: 'days' }] }),

    // physics
    task('sub-physics', 'Lab report 1', 'lab', -35, '23:59', { focusMinutes: 110 }),
    task('sub-physics', 'Lab report 2', 'lab', -14, '23:59', { focusMinutes: 90 }),
    task('sub-physics', 'Lab report 3', 'lab', 5, '23:59'),
    task('sub-physics', 'Mechanics test', 'exam', -6, '12:00', { done: false }),
    task('sub-physics', 'Final exam', 'exam', 33, '12:00'),

    // it security
    task('sub-itsec', 'Read: OWASP top 10', 'other', -20, '20:00', { focusMinutes: 40 }),
    task('sub-itsec', 'Phishing analysis essay', 'homework', -7, '23:59', { focusMinutes: 150 }),
    task('sub-itsec', 'Threat model', 'group', 3, '15:30'),
    task('sub-itsec', 'Presentation', 'group', 16, '10:00'),

    // probability
    task('sub-prob', 'Combinatorics worksheet', 'homework', -26, '23:59', { focusMinutes: 55 }),
    task('sub-prob', 'Quiz 1', 'exam', -16, '12:00', { focusMinutes: 75 }),
    task('sub-prob', 'Worksheet: distributions', 'homework', 1, '23:59'),
    task('sub-prob', 'Quiz 2', 'exam', 9, '12:00'),

    // past semester: complete
    ...[
      ['sub-prog', 'Hello world assignment', 'homework'],
      ['sub-prog', 'Sorting assignment', 'homework'],
      ['sub-prog', 'Midterm', 'exam'],
      ['sub-prog', 'Final project', 'group'],
      ['sub-linalg', 'Matrices worksheet', 'homework'],
      ['sub-linalg', 'Eigenvalues worksheet', 'homework'],
      ['sub-linalg', 'Final exam', 'exam'],
      ['sub-discrete', 'Graph theory set', 'homework'],
      ['sub-discrete', 'Proofs set', 'homework'],
      ['sub-discrete', 'Final exam', 'exam'],
    ].map(([s, title, type], i) =>
      task(s, title, type as TaskType, -150 + i * 7, '23:59', { focusMinutes: 60 + i * 5 }),
    ),
  ]

  // Weekly timetable on Monday to Friday only. It starts from today's weekday so a
  // weekday always has classes; on a weekend it starts from Monday.
  const firstDay = getISODay(today) <= 5 ? getISODay(today) : 1
  const wd = (offset: number) => ((firstDay - 1 + offset) % 5) + 1
  let c = 0
  const cls = (
    subjectId: string,
    type: ClassSession['type'],
    dayOffset: number,
    start: string,
    room: string,
    duration = 90,
    repeat: ClassSession['repeat'] = 'weekly',
  ): ClassSession => ({ id: `class-${++c}`, subjectId, type, weekday: wd(dayOffset), start, duration, room, repeat })

  const classes: ClassSession[] = [
    cls('sub-analysis', 'lecture', 0, '08:00', 'E205'),
    cls('sub-db', 'lecture', 0, '10:00', 'A23'),
    cls('sub-prob', 'lecture', 0, '12:00', 'F01'),
    cls('sub-itsec', 'seminar', 1, '09:00', 'E120'),
    cls('sub-physics', 'lecture', 1, '12:00', 'IS3'),
    cls('sub-analysis', 'seminar', 2, '10:00', 'E205'),
    cls('sub-db', 'seminar', 2, '14:00', 'F21'),
    cls('sub-physics', 'lab', 3, '08:00', 'IS2', 180, 'odd'),
    cls('sub-prob', 'seminar', 3, '14:00', 'F04', 90, 'even'),
    cls('sub-itsec', 'lecture', 4, '09:00', 'E120'),
    cls('sub-physics', 'seminar', 4, '12:00', 'IS3', 45),
  ]

  // Focus history: the last 5 days have sessions (streak), most reached the 2h goal.
  const minutesPerDay = [150, 135, 90, 125, 140, 60, 0, 130, 95, 120, 45, 130]
  const focusSessions: FocusSession[] = []
  minutesPerDay.forEach((total, i) => {
    const day = subDays(today, i + 1)
    let left = total
    let k = 0
    while (left > 0) {
      const m = Math.min(left, k % 2 === 0 ? 50 : 25)
      focusSessions.push({
        id: `focus-${i}-${k}`,
        taskId: null,
        minutes: m,
        endedAt: setHours(day, 9 + k * 2).toISOString(),
      })
      left -= m
      k++
    }
  })
  focusSessions.push(
    { id: 'focus-today-1', taskId: 'task-3', minutes: 50, endedAt: setHours(today, 7).toISOString() },
    { id: 'focus-today-2', taskId: 'task-2', minutes: 25, endedAt: setHours(today, 8).toISOString() },
  )

  return {
    user: { name: 'Bob', email: 'bob@gmail.com' },
    semesters,
    subjects,
    tasks,
    classes,
    focusSessions,
  }
}
