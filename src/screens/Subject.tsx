import { useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { ClassRow } from '../components/ClassRow'
import { Honeycomb } from '../components/hive/Honeycomb'
import { ScreenHeader } from '../components/layout/ScreenHeader'
import { TaskRow } from '../components/TaskRow'
import { Segmented } from '../components/ui/controls'
import { progress } from '../lib/model'
import { meadow } from '../lib/theme'
import { useStore } from '../store/useStore'
import { NotFound } from './Hives'

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

export function Subject() {
  const { id } = useParams()
  const navigate = useNavigate()
  const subject = useStore((s) => s.subjects.find((x) => x.id === id))
  const semester = useStore((s) => s.semesters.find((x) => x.id === subject?.semesterId))
  const allTasks = useStore((s) => s.tasks)
  const allClasses = useStore((s) => s.classes)
  const [tab, setTab] = useState<'tasks' | 'classes'>('tasks')
  if (!subject) return <NotFound />

  const tasks = allTasks.filter((t) => t.subjectId === subject.id).sort((a, b) => a.due.localeCompare(b.due))
  const open = tasks.filter((t) => !t.done)
  const done = tasks.filter((t) => t.done)
  const classes = allClasses
    .filter((c) => c.subjectId === subject.id)
    .sort((a, b) => a.weekday - b.weekday || a.start.localeCompare(b.start))
  const p = progress(tasks)

  return (
    <div>
      <ScreenHeader fallback={semester ? `/hives/${semester.id}` : '/hives'} />
      <div className="px-5">
        <div className="flex items-center gap-4">
          <div className="min-w-0 flex-1">
            <p className="text-sm text-bark">{semester?.name}</p>
            <h1 className="text-2xl font-bold">{subject.name}</h1>
            <p className="mt-1 text-base">
              <span className="font-bold tabular">{p.pct}%</span>
              <span className="text-bark">
                , {p.done} of {p.total} tasks done
              </span>
            </p>
          </div>
          {tasks.length > 0 && (
            <Honeycomb
              groups={[{ id: subject.id, name: subject.name, color: subject.color, cells: tasks.map((t) => ({ id: t.id, filled: t.done, label: t.title })) }]}
              cellSize={14}
              wax={false}
              onCellClick={(tid) => navigate(`/tasks/${tid}`)}
              label={`${subject.name} cells, one per task`}
              className="h-24 w-28 shrink-0"
            />
          )}
        </div>
        <div className="mt-3 h-1.5 rounded-full" style={{ background: meadow[subject.color].ink }} aria-hidden />

        <Segmented
          label="Show"
          className="mt-5"
          value={tab}
          onChange={setTab}
          options={[
            { id: 'tasks', label: `Tasks (${tasks.length})` },
            { id: 'classes', label: `Classes (${classes.length})` },
          ]}
        />

        {tab === 'tasks' ? (
          <div className="mt-4">
            {tasks.length === 0 && (
              <p className="rounded-card border border-dashed border-line px-4 py-5 text-base text-bark">
                No tasks yet. Use the + button to add one. The subject is already filled in.
              </p>
            )}
            {open.length > 0 && (
              <>
                <h2 className="mb-2 text-base font-bold text-bark">To do</h2>
                <ul className="flex flex-col gap-2">
                  {open.map((t) => (
                    <TaskRow key={t.id} task={t} showDate hideSubject />
                  ))}
                </ul>
              </>
            )}
            {done.length > 0 && (
              <>
                <h2 className="mb-2 mt-5 text-base font-bold text-bark">Done</h2>
                <ul className="flex flex-col gap-2">
                  {done.map((t) => (
                    <TaskRow key={t.id} task={t} showDate hideSubject />
                  ))}
                </ul>
              </>
            )}
          </div>
        ) : (
          <div className="mt-4">
            {classes.length === 0 ? (
              <p className="rounded-card border border-dashed border-line px-4 py-5 text-base text-bark">
                No classes yet. Use the + button to add the weekly timetable.
              </p>
            ) : (
              DAYS.map((day, i) => {
                const list = classes.filter((c) => c.weekday === i + 1)
                if (!list.length) return null
                return (
                  <section key={day} className="mb-3">
                    <h2 className="mb-1 text-base font-bold text-bark">{day}</h2>
                    <ul className="-mx-3">
                      {list.map((c) => (
                        <ClassRow key={c.id} cls={c} />
                      ))}
                    </ul>
                  </section>
                )
              })
            )}
          </div>
        )}
      </div>
    </div>
  )
}
