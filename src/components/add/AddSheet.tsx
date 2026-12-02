import { Check } from '@phosphor-icons/react'
import { addWeeks, format } from 'date-fns'
import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router'
import { CLASS_TYPES, MEADOW, REPEATS, TASK_TYPES, type ClassType, type MeadowColor, type Reminder, type Repeat, type SemesterPeriod, type TaskType } from '../../data/types'
import { formatMinutes, periodError, remindersLabel } from '../../lib/model'
import { useCurrentSemester } from '../../lib/selectors'
import { meadow } from '../../lib/theme'
import { useStore, useUi, type AddContext } from '../../store/useStore'
import { PeriodEditor } from '../PeriodEditor'
import { ReminderEditor } from '../ReminderEditor'
import { Button, cx, Segmented, SelectField, Switch, TextField } from '../ui/controls'
import { Sheet } from '../ui/overlays'

const WEEKDAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

/**
 * One sheet for everything the floating Add button can create.
 * What it offers depends on where it was opened (see AppShell).
 */
export function AddSheet() {
  const ctx = useUi((s) => s.addSheet)
  const close = useUi((s) => s.closeAdd)
  const [last, setLast] = useState<AddContext | null>(null)
  if (ctx && ctx !== last) setLast(ctx)
  const shown = ctx ?? last

  const title = shown?.kind === 'semester-or-subject' ? 'Add to your hives' : 'Add to your plan'
  return (
    <Sheet open={!!ctx} onClose={close} title={title}>
      {shown && <AddContent key={JSON.stringify(shown) + String(!!ctx)} ctx={shown} />}
    </Sheet>
  )
}

function AddContent({ ctx }: { ctx: AddContext }) {
  if (ctx.kind === 'semester-or-subject') return <HiveAdd semesterId={ctx.semesterId} />
  return <PlanAdd subjectId={ctx.subjectId} />
}

function PlanAdd({ subjectId }: { subjectId?: string }) {
  const [mode, setMode] = useState<'task' | 'class'>('task')
  return (
    <>
      <Segmented
        label="What to add"
        value={mode}
        onChange={setMode}
        options={[
          { id: 'task', label: 'Task' },
          { id: 'class', label: 'Class' },
        ]}
      />
      <div className="mt-5">{mode === 'task' ? <TaskForm subjectId={subjectId} /> : <ClassForm subjectId={subjectId} />}</div>
    </>
  )
}

function HiveAdd({ semesterId }: { semesterId?: string }) {
  const [mode, setMode] = useState<'subject' | 'semester'>('subject')
  return (
    <>
      <Segmented
        label="What to add"
        value={mode}
        onChange={setMode}
        options={[
          { id: 'subject', label: 'Subject' },
          { id: 'semester', label: 'Semester' },
        ]}
      />
      <div className="mt-5">{mode === 'subject' ? <SubjectForm semesterId={semesterId} /> : <SemesterForm />}</div>
    </>
  )
}

/* ---------------------------------------------------------------- subject picker shared by task/class */

function useSubjectOptions() {
  const semester = useCurrentSemester()
  const subjects = useStore((s) => s.subjects)
  return subjects.filter((s) => s.semesterId === semester?.id)
}

function SubjectSelect({ value, onChange, error }: { value: string; onChange: (v: string) => void; error?: string }) {
  const options = useSubjectOptions()
  const current = options.find((s) => s.id === value)
  return (
    <div>
      <SelectField
        label="Subject"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={!!error || undefined}
        className={error ? '!border-sting' : undefined}
      >
        <option value="" disabled>
          Choose a subject
        </option>
        {options.map((s) => (
          <option key={s.id} value={s.id}>
            {s.name}
          </option>
        ))}
      </SelectField>
      {current && (
        <p className="mt-1.5 flex items-center gap-1.5 px-1 text-xs text-bark">
          <span className="size-2.5 rounded-full" style={{ background: meadow[current.color].ink }} aria-hidden />
          Goes into the {current.name} block of your hive
        </p>
      )}
      {error && <p className="mt-1.5 px-1 text-xs text-sting">{error}</p>}
    </div>
  )
}

/* ---------------------------------------------------------------- task */

function TaskForm({ subjectId }: { subjectId?: string }) {
  const addTask = useStore((s) => s.addTask)
  const defaults = useStore((s) => s.settings.defaultReminders)
  const close = useUi((s) => s.closeAdd)
  const showToast = useUi((s) => s.showToast)
  const options = useSubjectOptions()

  const [title, setTitle] = useState('')
  const [subject, setSubject] = useState(subjectId ?? '')
  const [type, setType] = useState<TaskType>('homework')
  const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'))
  const [time, setTime] = useState('23:59')
  const [useDefault, setUseDefault] = useState(true)
  const [reminders, setReminders] = useState<Reminder[]>(defaults)
  const [tried, setTried] = useState(false)

  if (options.length === 0) return <p className="pb-4 text-base text-bark">Add a subject on the Hives tab first. Every task belongs to a subject.</p>

  const submit = (e: FormEvent) => {
    e.preventDefault()
    setTried(true)
    if (!title.trim() || !subject) return
    addTask({
      title: title.trim(),
      subjectId: subject,
      type,
      due: new Date(`${date}T${time}`).toISOString(),
      notes: '',
      reminders: useDefault ? null : reminders,
    })
    showToast('Task added')
    close()
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-3">
      <TextField
        label="Title"
        data-autofocus
        placeholder="For example: Lab report 4"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        error={tried && !title.trim() ? 'Give the task a title.' : undefined}
      />
      <SubjectSelect value={subject} onChange={setSubject} error={tried && !subject ? 'Choose which subject this task belongs to.' : undefined} />
      <SelectField label="Type" value={type} onChange={(e) => setType(e.target.value as TaskType)}>
        {TASK_TYPES.map((t) => (
          <option key={t.id} value={t.id}>
            {t.label}
          </option>
        ))}
      </SelectField>
      <div className="grid grid-cols-2 gap-3">
        <TextField label="Due date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        <TextField label="Time" type="time" value={time} onChange={(e) => setTime(e.target.value)} />
      </div>

      <div className="rounded-card bg-comb p-4">
        <div className="flex items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="text-base font-bold">Default reminders</p>
            <p className="text-sm text-bark">{remindersLabel(defaults)}</p>
          </div>
          <Switch label="Use default reminders" checked={useDefault} onChange={setUseDefault} />
        </div>
        {!useDefault && (
          <div className="mt-4 border-t border-line pt-4">
            <ReminderEditor value={reminders} onChange={setReminders} />
          </div>
        )}
      </div>

      <Button type="submit" block className="mt-2">
        Add task
      </Button>
    </form>
  )
}

/* ---------------------------------------------------------------- class */

function ClassForm({ subjectId }: { subjectId?: string }) {
  const addClass = useStore((s) => s.addClass)
  const defaultDuration = useStore((s) => s.settings.defaultClassDuration)
  const close = useUi((s) => s.closeAdd)
  const showToast = useUi((s) => s.showToast)
  const options = useSubjectOptions()

  const [subject, setSubject] = useState(subjectId ?? '')
  const [type, setType] = useState<ClassType>('lecture')
  const [weekday, setWeekday] = useState(1)
  const [start, setStart] = useState('10:00')
  const [duration, setDuration] = useState(defaultDuration)
  const [room, setRoom] = useState('')
  const [repeat, setRepeat] = useState<Repeat>('weekly')
  const [tried, setTried] = useState(false)

  if (options.length === 0) return <p className="pb-4 text-base text-bark">Add a subject on the Hives tab first. Every class belongs to a subject.</p>

  const submit = (e: FormEvent) => {
    e.preventDefault()
    setTried(true)
    if (!subject) return
    addClass({ subjectId: subject, type, weekday, start, duration, room: room.trim() || 'TBA', repeat })
    showToast('Class added')
    close()
  }

  const durations = Array.from(new Set([45, 60, 90, 120, 180, defaultDuration])).sort((a, b) => a - b)

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-3">
      <SubjectSelect value={subject} onChange={setSubject} error={tried && !subject ? 'Choose which subject this class belongs to.' : undefined} />
      <div className="grid grid-cols-2 gap-3">
        <SelectField label="Type" value={type} onChange={(e) => setType(e.target.value as ClassType)}>
          {CLASS_TYPES.map((t) => (
            <option key={t.id} value={t.id}>
              {t.label}
            </option>
          ))}
        </SelectField>
        <TextField label="Room" placeholder="E205" value={room} onChange={(e) => setRoom(e.target.value)} />
        <SelectField label="Day" value={weekday} onChange={(e) => setWeekday(Number(e.target.value))}>
          {WEEKDAYS.map((d, i) => (
            <option key={d} value={i + 1}>
              {d}
            </option>
          ))}
        </SelectField>
        <TextField label="Starts" type="time" value={start} onChange={(e) => setStart(e.target.value)} />
        <SelectField label="Length" value={duration} onChange={(e) => setDuration(Number(e.target.value))}>
          {durations.map((m) => (
            <option key={m} value={m}>
              {formatMinutes(m)}
            </option>
          ))}
        </SelectField>
        <SelectField label="Repeats" value={repeat} onChange={(e) => setRepeat(e.target.value as Repeat)}>
          {REPEATS.map((r) => (
            <option key={r.id} value={r.id}>
              {r.label}
            </option>
          ))}
        </SelectField>
      </div>
      <Button type="submit" block className="mt-2">
        Add class
      </Button>
    </form>
  )
}

/* ---------------------------------------------------------------- subject */

function ColorPicker({ value, onChange }: { value: MeadowColor; onChange: (c: MeadowColor) => void }) {
  return (
    <fieldset>
      <legend className="mb-2 px-1 text-sm text-bark">Color</legend>
      <div role="radiogroup" className="flex flex-wrap gap-2">
        {MEADOW.map((m) => {
          const active = m.id === value
          return (
            <button
              key={m.id}
              type="button"
              role="radio"
              aria-checked={active}
              aria-label={m.label}
              title={m.label}
              onClick={() => onChange(m.id)}
              className="relative flex size-12 items-center justify-center rounded-full"
            >
              <svg viewBox="0 0 40 44" className="size-11" aria-hidden>
                <path
                  d="M20 2 38 12.5v19L20 42 2 31.5v-19Z"
                  fill={`var(--${m.id})`}
                  stroke={meadow[m.id].ink}
                  strokeWidth={active ? 4 : 2.5}
                  strokeLinejoin="round"
                />
              </svg>
              {active && <Check size={18} weight="bold" className="absolute text-propolis" />}
            </button>
          )
        })}
      </div>
    </fieldset>
  )
}

function SubjectForm({ semesterId }: { semesterId?: string }) {
  const navigate = useNavigate()
  const semesters = useStore((s) => s.semesters)
  const subjects = useStore((s) => s.subjects)
  const addSubject = useStore((s) => s.addSubject)
  const close = useUi((s) => s.closeAdd)
  const showToast = useUi((s) => s.showToast)
  const current = useCurrentSemester()

  const [name, setName] = useState('')
  const [sem, setSem] = useState(semesterId ?? current?.id ?? semesters[0]?.id ?? '')
  const used = new Set(subjects.filter((s) => s.semesterId === sem).map((s) => s.color))
  const [color, setColor] = useState<MeadowColor>(MEADOW.find((m) => !used.has(m.id))?.id ?? 'sky')
  const [tried, setTried] = useState(false)

  if (semesters.length === 0) return <p className="pb-4 text-base text-bark">Add a semester first. Subjects live inside a semester’s hive.</p>

  const submit = (e: FormEvent) => {
    e.preventDefault()
    setTried(true)
    if (!name.trim()) return
    const id = addSubject({ name: name.trim(), semesterId: sem, color })
    showToast('Subject added')
    close()
    navigate(`/subjects/${id}`)
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-4">
      <TextField
        label="Subject name"
        data-autofocus
        placeholder="For example: Operating Systems"
        value={name}
        onChange={(e) => setName(e.target.value)}
        error={tried && !name.trim() ? 'Give the subject a name.' : undefined}
      />
      <SelectField label="Semester" value={sem} onChange={(e) => setSem(e.target.value)}>
        {semesters.map((s) => (
          <option key={s.id} value={s.id}>
            {s.name}
          </option>
        ))}
      </SelectField>
      <ColorPicker value={color} onChange={setColor} />
      <Button type="submit" block className="mt-2">
        Add subject
      </Button>
    </form>
  )
}

/* ---------------------------------------------------------------- semester */

function SemesterForm() {
  const navigate = useNavigate()
  const addSemester = useStore((s) => s.addSemester)
  const close = useUi((s) => s.closeAdd)
  const showToast = useUi((s) => s.showToast)
  const [name, setName] = useState('')
  const [start, setStart] = useState(format(new Date(), 'yyyy-MM-dd'))
  const [end, setEnd] = useState(format(addWeeks(new Date(), 15), 'yyyy-MM-dd'))
  const [periods, setPeriods] = useState<SemesterPeriod[]>([])
  const [tried, setTried] = useState(false)
  const order = end > start
  const periodsOk = periods.every((p) => !periodError(p, start, end))

  const submit = (e: FormEvent) => {
    e.preventDefault()
    setTried(true)
    if (!name.trim() || !order || !periodsOk) return
    const id = addSemester({ name: name.trim(), start, end, periods })
    showToast('Semester added')
    close()
    navigate(`/hives/${id}`)
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-3">
      <TextField
        label="Semester name"
        data-autofocus
        placeholder="For example: Spring 2027"
        value={name}
        onChange={(e) => setName(e.target.value)}
        error={tried && !name.trim() ? 'Give the semester a name.' : undefined}
      />
      <div className="grid grid-cols-2 gap-3">
        <TextField label="First day" type="date" value={start} onChange={(e) => setStart(e.target.value)} />
        <TextField
          label="Last day"
          type="date"
          value={end}
          onChange={(e) => setEnd(e.target.value)}
          error={tried && !order ? 'Must be after the first day.' : undefined}
        />
      </div>
      <fieldset className="mt-1">
        <legend className="mb-2 px-1 text-base font-bold">Periods</legend>
        <PeriodEditor value={periods} onChange={setPeriods} semStart={start} semEnd={end} showErrors={tried} />
      </fieldset>
      <p className={cx('px-1 text-sm text-bark')}>A new hive starts empty. Add subjects to build its blocks.</p>
      <Button type="submit" block className="mt-2">
        Add semester
      </Button>
    </form>
  )
}
