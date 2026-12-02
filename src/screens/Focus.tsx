import { ArrowCounterClockwise, CheckCircle, Fire, Pause, Play, Stop, Timer, X } from '@phosphor-icons/react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { Bee } from '../components/focus/Bee'
import { FlowerRing, HoneyJar } from '../components/focus/FocusArt'
import { Button, IconButton, SelectField, cx } from '../components/ui/controls'
import { focusStats, formatMinutes } from '../lib/model'
import { secondsLeft, useStore, useTimer } from '../store/useStore'

const DURATIONS = [1, 5, 10, 15, 20, 25, 30, 40, 45, 50, 60, 75, 90, 120]
const ITEM = 52

const clock = (sec: number) => {
  const s = Math.round(sec)
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const r = s % 60
  return h ? `${h}:${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}` : `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`
}

const MAX_MINUTES = 240

/** Scroll-snap wheel picker, as in the wireframe. Arrow keys change the value too. */
function DurationWheel({ value, onChange }: { value: number; onChange: (m: number) => void }) {
  const ref = useRef<HTMLDivElement>(null)
  // a custom length gets its own slot in the wheel
  const options = useMemo(() => (DURATIONS.includes(value) ? DURATIONS : [...DURATIONS, value].sort((a, b) => a - b)), [value])
  const idx = options.indexOf(value)
  const settling = useRef<number | undefined>(undefined)
  const mounted = useRef(false)

  // follow the value, also when it is set from outside (exact time)
  useEffect(() => {
    const el = ref.current
    if (!el || Math.round(el.scrollTop / ITEM) === idx) return
    el.scrollTo({ top: idx * ITEM, behavior: mounted.current ? 'smooth' : 'auto' })
    mounted.current = true
  }, [idx])

  const onScroll = () => {
    window.clearTimeout(settling.current)
    settling.current = window.setTimeout(() => {
      const el = ref.current
      if (!el) return
      const i = Math.round(el.scrollTop / ITEM)
      const v = options[Math.max(0, Math.min(options.length - 1, i))]
      if (v !== value) onChange(v)
    }, 80)
  }

  const step = (d: number) => {
    const i = Math.max(0, Math.min(options.length - 1, idx + d))
    onChange(options[i])
    ref.current?.scrollTo({ top: i * ITEM, behavior: 'smooth' })
  }

  return (
    <div className="relative mx-auto w-56">
      <div className="pointer-events-none absolute inset-x-0 top-1/2 h-[52px] -translate-y-1/2 rounded-control bg-comb-strong" aria-hidden />
      <div
        ref={ref}
        onScroll={onScroll}
        role="spinbutton"
        tabIndex={0}
        aria-label="Focus length"
        aria-valuemin={options[0]}
        aria-valuemax={options[options.length - 1]}
        aria-valuenow={value}
        aria-valuetext={formatMinutes(value)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowUp') {
            e.preventDefault()
            step(-1)
          }
          if (e.key === 'ArrowDown') {
            e.preventDefault()
            step(1)
          }
        }}
        className="no-scrollbar relative h-[156px] snap-y snap-mandatory overflow-y-auto rounded-control [mask-image:linear-gradient(transparent,#000_30%,#000_70%,transparent)]"
      >
        <div style={{ height: ITEM }} />
        {options.map((m) => (
          <button
            key={m}
            type="button"
            tabIndex={-1}
            onClick={() => {
              onChange(m)
              ref.current?.scrollTo({ top: options.indexOf(m) * ITEM, behavior: 'smooth' })
            }}
            className={cx(
              'flex w-full snap-center items-center justify-center font-brand tabular transition-colors',
              m === value ? 'text-[2.25rem] text-propolis' : 'text-xl text-bark',
            )}
            style={{ height: ITEM }}
          >
            {clock(m * 60)}
          </button>
        ))}
        <div style={{ height: ITEM }} />
      </div>
    </div>
  )
}

/** Type an exact focus length, for lengths the wheel doesn't offer. */
function ExactTime({ value, onSet }: { value: number; onSet: (m: number) => void }) {
  const [open, setOpen] = useState(false)
  const [h, setH] = useState(String(Math.floor(value / 60)))
  const [m, setM] = useState(String(value % 60))
  const total = (Number(h) || 0) * 60 + (Number(m) || 0)
  const error = total < 1 ? 'Set at least 1 minute.' : total > MAX_MINUTES ? `At most ${MAX_MINUTES / 60} hours.` : undefined

  if (!open)
    return (
      <button
        type="button"
        onClick={() => {
          setH(String(Math.floor(value / 60)))
          setM(String(value % 60))
          setOpen(true)
        }}
        className="mx-auto mt-1 flex min-h-11 items-center gap-1.5 rounded-control px-3 text-sm font-bold text-propolis underline underline-offset-4 hover:bg-comb-strong"
      >
        <Timer size={18} aria-hidden /> Set exact time
      </button>
    )

  const field = 'h-11 w-16 rounded-lg border-2 border-line bg-wax text-center text-lg font-bold tabular outline-none focus:border-propolis'
  return (
    <form
      className="mt-2 rounded-control bg-wax/60 p-3"
      onSubmit={(e) => {
        e.preventDefault()
        if (error) return
        onSet(total)
        setOpen(false)
      }}
      noValidate
    >
      <div className="flex items-center justify-center gap-2">
        <label className="flex items-center gap-1.5 text-base text-bark">
          <input className={field} type="number" inputMode="numeric" min={0} max={4} value={h} onChange={(e) => setH(e.target.value)} aria-label="Hours" />
          h
        </label>
        <label className="flex items-center gap-1.5 text-base text-bark">
          <input className={field} type="number" inputMode="numeric" min={0} max={59} value={m} onChange={(e) => setM(e.target.value)} aria-label="Minutes" autoFocus />
          min
        </label>
        <Button type="submit" className="ml-1 !min-h-11 px-4" disabled={!!error}>
          Set
        </Button>
        <IconButton label="Cancel" onClick={() => setOpen(false)}>
          <X size={18} />
        </IconButton>
      </div>
      {error && total > 0 && <p className="mt-1.5 text-center text-xs text-sting">{error}</p>}
    </form>
  )
}

export function Focus() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const tasks = useStore((s) => s.tasks)
  const subjects = useStore((s) => s.subjects)
  const sessions = useStore((s) => s.focusSessions)
  const { dailyGoalMinutes, fastTimers } = useStore((s) => s.settings)
  const timer = useTimer()

  const [minutes, setMinutes] = useState(25)
  const [taskId, setTaskId] = useState(params.get('task') ?? '')

  const openTasks = useMemo(() => tasks.filter((t) => !t.done || t.id === taskId).sort((a, b) => a.due.localeCompare(b.due)), [tasks, taskId])
  const stats = focusStats(sessions, dailyGoalMinutes)
  const active = timer.status === 'running' || timer.status === 'paused'

  const start = () => {
    timer.start(minutes * 60, taskId || null, fastTimers ? 60 : 1)
    navigate('/focus/session')
  }

  return (
    <div className="px-5 pt-[max(1rem,env(safe-area-inset-top))]">
      <h1 className="pt-2 text-2xl font-bold">Start your bee</h1>
      <p className="mt-1 text-base text-bark">While you focus, your bee collects nectar. Finished sessions fill today’s honey jar.</p>

      {active && (
        <Link to="/focus/session" className="mt-4 flex items-center gap-3 rounded-card bg-honey px-4 py-3 font-bold text-on-honey">
          <Bee size={28} />
          <span className="flex-1">A session is {timer.status === 'paused' ? 'paused' : 'running'}. Return to it</span>
        </Link>
      )}

      <section className="mt-5 rounded-card bg-comb px-4 pb-5 pt-4" aria-label="New focus session">
        <div className="flex justify-center">
          <Bee size={48} />
        </div>
        <DurationWheel value={minutes} onChange={setMinutes} />
        <ExactTime value={minutes} onSet={setMinutes} />

        <SelectField label="Focus on" className="mt-4" value={taskId} onChange={(e) => setTaskId(e.target.value)}>
          <option value="">No task</option>
          {openTasks.map((t) => (
            <option key={t.id} value={t.id}>
              {t.title} ({subjects.find((s) => s.id === t.subjectId)?.name})
            </option>
          ))}
        </SelectField>
        <p className="mt-1.5 px-1 text-xs text-bark">
          {taskId ? 'The time is added to this task.' : 'Without a task the time counts toward your daily goal but is not tracked on a task.'}
        </p>

        <Button block className="mt-4" icon={<Play size={20} weight="fill" />} onClick={start} disabled={active}>
          Start {formatMinutes(minutes)} focus
        </Button>
      </section>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <div className="rounded-card border border-line p-4">
          <p className="text-base font-bold">Daily goal</p>
          <div className="mt-2 flex items-center gap-2">
            <HoneyJar pct={stats.goalPct} size={60} />
            <div>
              <p className="text-xl font-bold tabular">{stats.goalPct}%</p>
              <p className="text-xs text-bark">of {formatMinutes(dailyGoalMinutes)}</p>
            </div>
          </div>
        </div>
        <div className="rounded-card border border-line p-4">
          <p className="text-base font-bold">Honey jars</p>
          <p className="mt-2 font-brand text-[2.5rem] leading-none tabular">{stats.jars}</p>
          <p className="mt-1 text-xs text-bark">One for every day you reach the goal</p>
        </div>
        <div className="col-span-2 grid grid-cols-3 divide-x divide-line rounded-card border border-line py-3">
          <div className="px-3">
            <Timer size={20} aria-hidden />
            <p className="mt-1 text-base font-bold tabular">{formatMinutes(stats.todayMinutes)}</p>
            <p className="text-xs text-bark">focus today</p>
          </div>
          <div className="px-3">
            <CheckCircle size={20} aria-hidden />
            <p className="mt-1 text-base font-bold tabular">{stats.todaySessions}</p>
            <p className="text-xs text-bark">sessions today</p>
          </div>
          <div className="px-3">
            <Fire size={20} aria-hidden />
            <p className="mt-1 text-base font-bold tabular">{stats.streak} days</p>
            <p className="text-xs text-bark">streak</p>
          </div>
        </div>
      </div>
    </div>
  )
}

/* ---------------------------------------------------------------- running session */

export function FocusSession() {
  const navigate = useNavigate()
  const timer = useTimer()
  const task = useStore((s) => s.tasks.find((t) => t.id === timer.taskId))
  const logFocus = useStore((s) => s.logFocus)
  const sessions = useStore((s) => s.focusSessions)
  const goal = useStore((s) => s.settings.dailyGoalMinutes)
  const [left, setLeft] = useState(() => secondsLeft(timer))
  const [result, setResult] = useState<{ minutes: number; jar: boolean } | null>(null)

  // opened directly without a session (e.g. after a reload): go back to the setup screen
  useEffect(() => {
    if (useTimer.getState().status === 'idle') navigate('/focus', { replace: true })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (timer.status !== 'running') {
      setLeft(secondsLeft(useTimer.getState()))
      return
    }
    const t = window.setInterval(() => {
      const l = secondsLeft(useTimer.getState())
      setLeft(l)
      if (l <= 0) complete()
    }, 200)
    return () => window.clearInterval(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timer.status, timer.endsAt])

  const complete = () => {
    const st = useTimer.getState()
    if (st.status === 'done') return
    const elapsed = st.totalSec - secondsLeft(st)
    st.finish()
    const minutes = Math.round(elapsed / 60)
    const before = focusStats(sessions, goal).todayMinutes
    if (minutes > 0) logFocus(st.taskId, minutes)
    setResult({ minutes, jar: before < goal && before + minutes >= goal })
  }

  const progress = timer.totalSec ? 1 - left / timer.totalSec : 0
  const running = timer.status === 'running'

  if (timer.status === 'done' && result) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
        <FlowerRing progress={result.minutes > 0 ? 1 : 0} running={false} size={220}>
          <HoneyJar pct={result.minutes > 0 ? 100 : 0} size={64} />
        </FlowerRing>
        <h1 className="mt-6 text-2xl font-bold">{result.minutes > 0 ? 'Nectar collected' : 'Session stopped'}</h1>
        <p className="mt-2 max-w-72 text-base text-bark">
          {result.minutes > 0
            ? `${formatMinutes(result.minutes)} of focus${task ? ` added to ${task.title}` : ' added to your daily goal'}.`
            : 'Less than a minute passed, so nothing was saved.'}
        </p>
        {result.jar && (
          <p className="mt-4 rounded-full bg-honey px-4 py-2 text-base font-bold text-on-honey">Daily goal reached. You earned a honey jar</p>
        )}
        <div className="mt-8 flex w-full flex-col gap-2">
          {task && (
            <Button
              variant="secondary"
              block
              onClick={() => {
                timer.clear()
                navigate(`/tasks/${task.id}`, { replace: true })
              }}
            >
              Open {task.title}
            </Button>
          )}
          <Button
            block
            onClick={() => {
              timer.clear()
              navigate('/focus', { replace: true })
            }}
          >
            Done
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-1 flex-col items-center px-6 pb-[max(2rem,env(safe-area-inset-bottom))] pt-[max(1.5rem,env(safe-area-inset-top))] text-center">
      <p className="text-sm text-bark">{task ? `Focusing on ${task.title}` : 'Focus session, not tracked on a task'}</p>
      <h1 className="mt-1 text-2xl font-bold" aria-live="polite">
        {running ? 'Bee is collecting nectar…' : 'Your bee is resting'}
      </h1>

      <div className="flex flex-1 items-center justify-center py-6">
        <FlowerRing progress={progress} running={running} size={300}>
          <span className="font-brand text-[2.25rem] leading-none text-propolis tabular" role="timer" aria-label={`${clock(left)} left`}>
            {clock(left)}
          </span>
        </FlowerRing>
      </div>

      <div className="flex items-center justify-center gap-8">
        <IconButton label="Restart timer" className="size-14 bg-comb" onClick={() => timer.reset()}>
          <ArrowCounterClockwise size={26} />
        </IconButton>
        <button
          type="button"
          onClick={() => (running ? timer.pause() : timer.resume())}
          aria-label={running ? 'Pause' : 'Resume'}
          className="flex size-20 items-center justify-center rounded-full bg-honey text-on-honey shadow-float"
        >
          {running ? <Pause size={36} weight="fill" /> : <Play size={36} weight="fill" />}
        </button>
        <IconButton label="Finish and save the time so far" className="size-14 bg-comb" onClick={complete}>
          <Stop size={26} weight="fill" />
        </IconButton>
      </div>
      <p className="mt-4 text-xs text-bark">Stop saves the time you have focused so far.</p>
    </div>
  )
}
