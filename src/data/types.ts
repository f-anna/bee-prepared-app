export type MeadowColor =
  | 'clover' | 'lavender' | 'sky' | 'sage' | 'poppy' | 'apricot'
  | 'mint' | 'iris' | 'rose' | 'moss' | 'hazel' | 'stone'

export const MEADOW: { id: MeadowColor; label: string }[] = [
  { id: 'sky', label: 'Cornflower' },
  { id: 'sage', label: 'Sage' },
  { id: 'apricot', label: 'Apricot' },
  { id: 'clover', label: 'Clover' },
  { id: 'lavender', label: 'Lavender' },
  { id: 'poppy', label: 'Poppy' },
  { id: 'mint', label: 'Mint' },
  { id: 'iris', label: 'Iris' },
  { id: 'rose', label: 'Rose' },
  { id: 'moss', label: 'Moss' },
  { id: 'hazel', label: 'Hazel' },
  { id: 'stone', label: 'Stone' },
]

export interface User {
  name: string
  email: string
}

export type PeriodKind = 'study' | 'break' | 'exam'

export const PERIOD_KINDS: { id: PeriodKind; label: string }[] = [
  { id: 'study', label: 'Study period' },
  { id: 'break', label: 'Break' },
  { id: 'exam', label: 'Exam period' },
]

export interface SemesterPeriod {
  kind: PeriodKind
  /** ISO date (yyyy-MM-dd), inclusive */
  start: string
  /** ISO date (yyyy-MM-dd), inclusive */
  end: string
}

export interface Semester {
  id: string
  name: string
  /** ISO date (yyyy-MM-dd), the Monday of teaching week 1 */
  start: string
  /** ISO date (yyyy-MM-dd) */
  end: string
  /** Days not covered by a period count as study period. Missing on older saves. */
  periods?: SemesterPeriod[]
}

export interface Subject {
  id: string
  semesterId: string
  name: string
  color: MeadowColor
}

export type TaskType = 'exam' | 'homework' | 'group' | 'lab' | 'other'

export const TASK_TYPES: { id: TaskType; label: string }[] = [
  { id: 'exam', label: 'Exam' },
  { id: 'homework', label: 'Homework' },
  { id: 'group', label: 'Group project' },
  { id: 'lab', label: 'Lab report' },
  { id: 'other', label: 'Other' },
]

export type ReminderUnit = 'minutes' | 'hours' | 'days'

export interface Reminder {
  amount: number
  unit: ReminderUnit
}

export interface Task {
  id: string
  subjectId: string
  title: string
  type: TaskType
  /** ISO datetime */
  due: string
  notes: string
  done: boolean
  /** null means "use the default reminders from Settings" */
  reminders: Reminder[] | null
  /** focus time tracked against this task, in minutes */
  focusMinutes: number
}

export type ClassType = 'lecture' | 'seminar' | 'lab'

export const CLASS_TYPES: { id: ClassType; label: string }[] = [
  { id: 'lecture', label: 'Lecture' },
  { id: 'seminar', label: 'Seminar' },
  { id: 'lab', label: 'Lab' },
]

export type Repeat = 'weekly' | 'odd' | 'even'

export const REPEATS: { id: Repeat; label: string }[] = [
  { id: 'weekly', label: 'Every week' },
  { id: 'odd', label: 'Odd weeks' },
  { id: 'even', label: 'Even weeks' },
]

export interface ClassSession {
  id: string
  subjectId: string
  type: ClassType
  /** 1 = Monday ... 7 = Sunday */
  weekday: number
  /** "HH:mm" */
  start: string
  /** minutes */
  duration: number
  room: string
  repeat: Repeat
}

export interface FocusSession {
  id: string
  taskId: string | null
  minutes: number
  /** ISO datetime */
  endedAt: string
}

export type ThemeSetting = 'light' | 'dark'
export type CalendarView = 'day' | 'week' | 'month'

export interface Settings {
  theme: ThemeSetting
  language: 'en'
  defaultCalendarView: CalendarView
  defaultClassDuration: number
  weekStartsOn: 0 | 1
  defaultReminders: Reminder[]
  dailyGoalMinutes: number
  sounds: boolean
  /** prototype only: focus timers run 60x faster for demos */
  fastTimers: boolean
}
