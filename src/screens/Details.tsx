import { BellSimple, Timer, Trash } from '@phosphor-icons/react'
import { format, parseISO } from 'date-fns'
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { ScreenHeader } from '../components/layout/ScreenHeader'
import { ReminderEditor } from '../components/ReminderEditor'
import { HexCheck } from '../components/TaskRow'
import { Button, IconButton, SectionTitle, SelectField, Switch, TextArea, TextField } from '../components/ui/controls'
import { Dialog } from '../components/ui/overlays'
import { CLASS_TYPES, REPEATS, TASK_TYPES, type ClassType, type Repeat, type TaskType } from '../data/types'
import { endTime, formatMinutes, isOverdue, remindersLabel } from '../lib/model'
import { meadow } from '../lib/theme'
import { useStore, useUi } from '../store/useStore'
import { NotFound } from './Hives'

export function TaskDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const task = useStore((s) => s.tasks.find((t) => t.id === id))
  const subjects = useStore((s) => s.subjects)
  const defaults = useStore((s) => s.settings.defaultReminders)
  const { updateTask, toggleTask, deleteTask } = useStore.getState()
  const showToast = useUi((s) => s.showToast)
  const [confirm, setConfirm] = useState(false)
  if (!task) return <NotFound />

  const subject = subjects.find((s) => s.id === task.subjectId)
  const semesterSubjects = subjects.filter((s) => s.semesterId === subject?.semesterId)
  const due = parseISO(task.due)
  const usingDefault = task.reminders === null

  const setDue = (date: string, time: string) => {
    const d = parseISO(`${date}T${time}`)
    if (!isNaN(d.getTime())) updateTask(task.id, { due: d.toISOString() })
  }

  const toggle = () => {
    toggleTask(task.id)
    showToast(task.done ? 'Marked as not done' : 'Done. One more cell of honey')
  }

  return (
    <div>
      <ScreenHeader
        fallback={subject ? `/subjects/${subject.id}` : '/'}
        action={
          <IconButton label="Delete task" onClick={() => setConfirm(true)}>
            <Trash size={22} />
          </IconButton>
        }
      />
      <div className="px-5">
        <div className="flex items-start gap-2">
          <div className="-ml-2 pt-0.5">
            <HexCheck done={task.done} onToggle={toggle} label={`Mark ${task.title} as done`} size={36} />
          </div>
          <div className="min-w-0 flex-1">
            {subject && (
              <Link to={`/subjects/${subject.id}`} className="inline-flex items-center gap-1.5 text-sm font-bold text-bark hover:text-propolis">
                <span className="size-2.5 rounded-full" style={{ background: meadow[subject.color].ink }} aria-hidden />
                {subject.name}
              </Link>
            )}
            <h1 className="text-2xl font-bold">{task.title}</h1>
            <p className={isOverdue(task) ? 'font-bold text-sting' : 'text-bark'}>
              {task.done ? 'Done' : isOverdue(task) ? 'Overdue' : 'Due'} {format(due, 'EEEE d MMMM, HH:mm')}
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-3">
          <TextField label="Title" value={task.title} onChange={(e) => updateTask(task.id, { title: e.target.value })} />
          <div className="grid grid-cols-2 gap-3">
            <SelectField label="Subject" value={task.subjectId} onChange={(e) => updateTask(task.id, { subjectId: e.target.value })}>
              {semesterSubjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </SelectField>
            <SelectField label="Type" value={task.type} onChange={(e) => updateTask(task.id, { type: e.target.value as TaskType })}>
              {TASK_TYPES.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.label}
                </option>
              ))}
            </SelectField>
            <TextField label="Due date" type="date" value={format(due, 'yyyy-MM-dd')} onChange={(e) => setDue(e.target.value, format(due, 'HH:mm'))} />
            <TextField label="Time" type="time" value={format(due, 'HH:mm')} onChange={(e) => setDue(format(due, 'yyyy-MM-dd'), e.target.value)} />
          </div>
          <TextArea
            label="Notes"
            value={task.notes}
            placeholder="Add details, links or a checklist"
            onChange={(e) => updateTask(task.id, { notes: e.target.value })}
          />
        </div>

        <SectionTitle>Notifications</SectionTitle>
        <div className="rounded-card bg-comb p-4">
          <div className="flex items-center gap-3">
            <BellSimple size={22} weight="fill" className="shrink-0" aria-hidden />
            <div className="min-w-0 flex-1">
              <p className="text-base font-bold">Use default reminders</p>
              <p className="text-sm text-bark">{remindersLabel(defaults)}</p>
            </div>
            <Switch
              label="Use default reminders"
              checked={usingDefault}
              onChange={(v) => updateTask(task.id, { reminders: v ? null : [...defaults] })}
            />
          </div>
          {!usingDefault && (
            <div className="mt-4 border-t border-line pt-4">
              <p className="mb-2 text-sm text-bark">Reminders for this task only</p>
              <ReminderEditor value={task.reminders ?? []} onChange={(r) => updateTask(task.id, { reminders: r })} />
            </div>
          )}
        </div>
        <Link to="/settings#notifications" className="mt-2 inline-block px-1 py-2 text-sm font-bold underline underline-offset-4">
          Change default reminders
        </Link>

        <SectionTitle>Focus time</SectionTitle>
        <div className="flex items-center gap-4 rounded-card border border-line p-4">
          <Timer size={28} className="shrink-0" aria-hidden />
          <div className="flex-1">
            <p className="text-xl font-bold tabular">{task.focusMinutes ? formatMinutes(task.focusMinutes) : 'None yet'}</p>
            <p className="text-sm text-bark">tracked on this task</p>
          </div>
        </div>
        <Button block className="mt-3" icon={<Timer size={20} weight="bold" />} onClick={() => navigate(`/focus?task=${task.id}`)}>
          Start focus on this task
        </Button>
        <Button block variant="secondary" className="mt-2" onClick={toggle}>
          {task.done ? 'Mark as not done' : 'Mark as done'}
        </Button>
      </div>

      <Dialog
        open={confirm}
        onClose={() => setConfirm(false)}
        title="Delete this task?"
        actions={
          <>
            <Button
              variant="danger"
              block
              onClick={() => {
                deleteTask(task.id)
                showToast('Task deleted')
                navigate(subject ? `/subjects/${subject.id}` : '/', { replace: true })
              }}
            >
              Delete task
            </Button>
            <Button variant="ghost" block onClick={() => setConfirm(false)}>
              Keep task
            </Button>
          </>
        }
      >
        “{task.title}” and its {formatMinutes(task.focusMinutes || 0)} of focus time will be removed. Its cell leaves the hive.
      </Dialog>
    </div>
  )
}

const WEEKDAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

export function ClassDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const cls = useStore((s) => s.classes.find((c) => c.id === id))
  const subjects = useStore((s) => s.subjects)
  const { updateClass, deleteClass } = useStore.getState()
  const showToast = useUi((s) => s.showToast)
  const [confirm, setConfirm] = useState(false)
  if (!cls) return <NotFound />
  const subject = subjects.find((s) => s.id === cls.subjectId)
  const type = CLASS_TYPES.find((t) => t.id === cls.type)?.label

  return (
    <div>
      <ScreenHeader
        fallback="/calendar"
        action={
          <IconButton label="Delete class" onClick={() => setConfirm(true)}>
            <Trash size={22} />
          </IconButton>
        }
      />
      <div className="px-5">
        {subject && (
          <Link to={`/subjects/${subject.id}`} className="inline-flex items-center gap-1.5 text-sm font-bold text-bark hover:text-propolis">
            <span className="size-2.5 rounded-full" style={{ background: meadow[subject.color].ink }} aria-hidden />
            {subject.name}
          </Link>
        )}
        <h1 className="text-2xl font-bold">
          {subject?.name} {type?.toLowerCase()}
        </h1>
        <p className="text-base text-bark">
          {WEEKDAYS[cls.weekday - 1]}s, {cls.start} to {endTime(cls)} in {cls.room}
        </p>

        <div className="mt-6 grid grid-cols-2 gap-3">
          <SelectField label="Type" value={cls.type} onChange={(e) => updateClass(cls.id, { type: e.target.value as ClassType })}>
            {CLASS_TYPES.map((t) => (
              <option key={t.id} value={t.id}>
                {t.label}
              </option>
            ))}
          </SelectField>
          <TextField label="Room" value={cls.room} onChange={(e) => updateClass(cls.id, { room: e.target.value })} />
          <SelectField label="Day" value={cls.weekday} onChange={(e) => updateClass(cls.id, { weekday: Number(e.target.value) })}>
            {WEEKDAYS.map((d, i) => (
              <option key={d} value={i + 1}>
                {d}
              </option>
            ))}
          </SelectField>
          <TextField label="Starts" type="time" value={cls.start} onChange={(e) => e.target.value && updateClass(cls.id, { start: e.target.value })} />
          <SelectField label="Length" value={cls.duration} onChange={(e) => updateClass(cls.id, { duration: Number(e.target.value) })}>
            {[45, 60, 90, 120, 180].map((m) => (
              <option key={m} value={m}>
                {formatMinutes(m)}
              </option>
            ))}
          </SelectField>
          <SelectField label="Repeats" value={cls.repeat} onChange={(e) => updateClass(cls.id, { repeat: e.target.value as Repeat })}>
            {REPEATS.map((r) => (
              <option key={r.id} value={r.id}>
                {r.label}
              </option>
            ))}
          </SelectField>
        </div>
      </div>

      <Dialog
        open={confirm}
        onClose={() => setConfirm(false)}
        title="Delete this class?"
        actions={
          <>
            <Button
              variant="danger"
              block
              onClick={() => {
                deleteClass(cls.id)
                showToast('Class deleted')
                navigate(-1)
              }}
            >
              Delete class
            </Button>
            <Button variant="ghost" block onClick={() => setConfirm(false)}>
              Keep class
            </Button>
          </>
        }
      >
        It will be removed from every week of the timetable.
      </Dialog>
    </div>
  )
}
