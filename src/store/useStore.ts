import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { createSeed, DEFAULT_SETTINGS } from '../data/seed'
import type { ClassSession, FocusSession, Semester, Settings, Subject, Task, User } from '../data/types'

/**
 * The fake backend. Everything lives in localStorage so the demo
 * survives reloads; "Reset demo data" in Settings restores the seed.
 */

const uid = (prefix: string) => `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`

interface DataState {
  signedIn: boolean
  user: User
  semesters: Semester[]
  subjects: Subject[]
  tasks: Task[]
  classes: ClassSession[]
  focusSessions: FocusSession[]
  settings: Settings
}

interface Actions {
  signIn: (email: string) => void
  register: (name: string, email: string) => void
  signOut: () => void
  deleteAccount: () => void
  updateUser: (patch: Partial<User>) => void

  addSemester: (s: Omit<Semester, 'id'>) => string
  updateSemester: (id: string, patch: Partial<Semester>) => void
  addSubject: (s: Omit<Subject, 'id'>) => string

  addTask: (t: Omit<Task, 'id' | 'done' | 'focusMinutes'>) => string
  updateTask: (id: string, patch: Partial<Task>) => void
  toggleTask: (id: string) => void
  deleteTask: (id: string) => void

  addClass: (c: Omit<ClassSession, 'id'>) => string
  updateClass: (id: string, patch: Partial<ClassSession>) => void
  deleteClass: (id: string) => void

  logFocus: (taskId: string | null, minutes: number) => void

  updateSettings: (patch: Partial<Settings>) => void
  resetDemo: () => void
}

const fresh = (): DataState => ({
  signedIn: false,
  ...createSeed(),
  settings: DEFAULT_SETTINGS,
})

export const useStore = create<DataState & Actions>()(
  persist(
    (set) => ({
      ...fresh(),

      signIn: (email) =>
        set((s) => ({ signedIn: true, user: { ...s.user, email } })),
      register: (name, email) =>
        set(() => ({ ...fresh(), signedIn: true, user: { name, email } })),
      signOut: () => set({ signedIn: false }),
      deleteAccount: () => set(fresh()),
      updateUser: (patch) => set((s) => ({ user: { ...s.user, ...patch } })),

      addSemester: (sem) => {
        const id = uid('sem')
        set((s) => ({ semesters: [{ ...sem, id }, ...s.semesters] }))
        return id
      },
      updateSemester: (id, patch) =>
        set((s) => ({ semesters: s.semesters.map((x) => (x.id === id ? { ...x, ...patch } : x)) })),
      addSubject: (sub) => {
        const id = uid('sub')
        set((s) => ({ subjects: [...s.subjects, { ...sub, id }] }))
        return id
      },

      addTask: (t) => {
        const id = uid('task')
        set((s) => ({ tasks: [...s.tasks, { ...t, id, done: false, focusMinutes: 0 }] }))
        return id
      },
      updateTask: (id, patch) =>
        set((s) => ({ tasks: s.tasks.map((t) => (t.id === id ? { ...t, ...patch } : t)) })),
      toggleTask: (id) =>
        set((s) => ({ tasks: s.tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t)) })),
      deleteTask: (id) => set((s) => ({ tasks: s.tasks.filter((t) => t.id !== id) })),

      addClass: (c) => {
        const id = uid('class')
        set((s) => ({ classes: [...s.classes, { ...c, id }] }))
        return id
      },
      updateClass: (id, patch) =>
        set((s) => ({ classes: s.classes.map((c) => (c.id === id ? { ...c, ...patch } : c)) })),
      deleteClass: (id) => set((s) => ({ classes: s.classes.filter((c) => c.id !== id) })),

      logFocus: (taskId, minutes) =>
        set((s) => ({
          focusSessions: [
            ...s.focusSessions,
            { id: uid('focus'), taskId, minutes, endedAt: new Date().toISOString() },
          ],
          tasks: taskId
            ? s.tasks.map((t) => (t.id === taskId ? { ...t, focusMinutes: t.focusMinutes + minutes } : t))
            : s.tasks,
        })),

      updateSettings: (patch) => set((s) => ({ settings: { ...s.settings, ...patch } })),
      resetDemo: () => set((s) => ({ ...fresh(), signedIn: s.signedIn })),
    }),
    {
      name: 'bee-prepared-v1',
      // new settings keys get their defaults when old saved data is loaded
      merge: (saved, current) => {
        const p = (saved ?? {}) as Partial<DataState>
        const settings = { ...current.settings, ...p.settings }
        // older saves may still say "system"
        if (settings.theme !== 'light' && settings.theme !== 'dark') settings.theme = current.settings.theme
        return { ...current, ...p, settings }
      },
    },
  ),
)

/* ---------------------------------------------------------------- UI state (not persisted) */

export type AddContext =
  | { kind: 'task-or-class'; subjectId?: string; date?: string }
  | { kind: 'semester-or-subject'; semesterId?: string }

interface UiState {
  addSheet: AddContext | null
  openAdd: (ctx: AddContext) => void
  closeAdd: () => void
  toast: { id: number; text: string } | null
  showToast: (text: string) => void
}

export const useUi = create<UiState>()((set) => ({
  addSheet: null,
  openAdd: (ctx) => set({ addSheet: ctx }),
  closeAdd: () => set({ addSheet: null }),
  toast: null,
  showToast: (text) => set({ toast: { id: Date.now(), text } }),
}))

/* ---------------------------------------------------------------- focus timer (not persisted) */

interface TimerState {
  taskId: string | null
  totalSec: number
  /** 1 normally, 60 in demo mode */
  speed: number
  /** epoch ms when the current run ends; null while paused */
  endsAt: number | null
  /** seconds left while paused */
  pausedLeft: number
  status: 'idle' | 'running' | 'paused' | 'done'
  start: (totalSec: number, taskId: string | null, speed: number) => void
  pause: () => void
  resume: () => void
  reset: () => void
  finish: () => void
  clear: () => void
}

/** Seconds left on the timer right now (in timer time, not wall time). */
export function secondsLeft(t: Pick<TimerState, 'endsAt' | 'pausedLeft' | 'speed'>) {
  if (t.endsAt === null) return t.pausedLeft
  return Math.max(0, ((t.endsAt - Date.now()) / 1000) * t.speed)
}

export const useTimer = create<TimerState>()((set, get) => ({
  taskId: null,
  totalSec: 25 * 60,
  speed: 1,
  endsAt: null,
  pausedLeft: 25 * 60,
  status: 'idle',
  start: (totalSec, taskId, speed) =>
    set({ totalSec, taskId, speed, endsAt: Date.now() + (totalSec * 1000) / speed, pausedLeft: totalSec, status: 'running' }),
  pause: () => {
    const s = get()
    if (s.endsAt === null) return
    set({ endsAt: null, pausedLeft: secondsLeft(s), status: 'paused' })
  },
  resume: () => set((s) => ({ endsAt: Date.now() + (s.pausedLeft * 1000) / s.speed, status: 'running' })),
  reset: () => set((s) => ({ endsAt: null, pausedLeft: s.totalSec, status: 'paused' })),
  finish: () => set((s) => ({ endsAt: null, pausedLeft: secondsLeft(s), status: 'done' })),
  clear: () => set({ status: 'idle', endsAt: null, taskId: null }),
}))
