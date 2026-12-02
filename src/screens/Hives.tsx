import { CaretRight } from '@phosphor-icons/react'
import { format, parseISO } from 'date-fns'
import { Link, useParams } from 'react-router'
import { Skep } from '../components/hive/Skep'
import { ScreenHeader } from '../components/layout/ScreenHeader'
import { cx, SectionTitle } from '../components/ui/controls'
import type { Semester } from '../data/types'
import { PeriodEditor } from '../components/PeriodEditor'
import { PERIOD_KINDS } from '../data/types'
import { inSemester, periodOn, semesterWeek } from '../lib/model'
import { useCurrentSemester, useHive } from '../lib/selectors'
import { meadow } from '../lib/theme'
import { useStore } from '../store/useStore'

const range = (s: Semester) => `${format(parseISO(s.start), 'd MMM yyyy')} to ${format(parseISO(s.end), 'd MMM yyyy')}`

function SemesterCard({ semester, current }: { semester: Semester; current: boolean }) {
  const { progress, subjects } = useHive(semester.id)
  return (
    <Link
      to={`/hives/${semester.id}`}
      className={cx(
        'group flex items-center gap-4 rounded-card p-4 transition-colors',
        current ? 'bg-comb hover:bg-comb-strong' : 'border border-line hover:bg-comb',
      )}
    >
      <Skep pct={progress.pct} size={current ? 112 : 72} className="shrink-0" />
      <div className="min-w-0 flex-1">
        <h2 className="text-lg font-bold">{semester.name}</h2>
        <p className="text-sm text-bark">{range(semester)}</p>
        <p className="mt-2 text-base">
          <span className="font-bold tabular">{progress.pct}% full</span>
        </p>
        <p className="text-sm text-bark">
          {subjects.length === 0
            ? 'Empty hive. Add a subject to start.'
            : `${subjects.length} subjects, ${progress.done} of ${progress.total} tasks done`}
        </p>
      </div>
      <CaretRight size={20} className="shrink-0 text-bark" aria-hidden />
    </Link>
  )
}

export function Hives() {
  const semesters = useStore((s) => s.semesters)
  const current = useCurrentSemester()
  const others = [...semesters].filter((s) => s.id !== current?.id).sort((a, b) => b.start.localeCompare(a.start))

  return (
    <div className="px-5 pt-[max(1rem,env(safe-area-inset-top))]">
      <h1 className="pt-2 text-2xl font-bold">Hives</h1>
      <p className="mt-1 text-base text-bark">Every semester is a hive. Each finished task adds honey to it.</p>
      {current && (
        <>
          <SectionTitle>This semester</SectionTitle>
          <SemesterCard semester={current} current />
        </>
      )}
      {others.length > 0 && (
        <>
          <SectionTitle>Other semesters</SectionTitle>
          <div className="flex flex-col gap-3">
            {others.map((s) => (
              <SemesterCard key={s.id} semester={s} current={false} />
            ))}
          </div>
        </>
      )}
    </div>
  )
}

export function Hive() {
  const { id } = useParams()
  const semester = useStore((s) => s.semesters.find((x) => x.id === id))
  const updateSemester = useStore((s) => s.updateSemester)
  const { groups, progress, subjects } = useHive(id)
  if (!semester) return <NotFound />

  const today = new Date()
  const totalWeeks = semesterWeek(semester, parseISO(semester.end))
  const week = inSemester(semester, today) ? semesterWeek(semester, today) : null

  return (
    <div>
      <ScreenHeader fallback="/hives" />
      <div className="px-5">
        <h1 className="text-2xl font-bold">{semester.name} hive</h1>
        <p className="mt-1 text-base text-bark">
          {week ? `Week ${week} of ${totalWeeks}, ${PERIOD_KINDS.find((k) => k.id === periodOn(semester, today))?.label.toLowerCase()}` : range(semester)}
        </p>

        <div className="mt-4 flex items-center gap-5">
          <Skep pct={progress.pct} size={150} label={`Hive ${progress.pct}% full`} className="shrink-0" />
          <div>
            <p className="font-brand text-[3.5rem] leading-none tabular" aria-hidden>
              {progress.pct}%
            </p>
            <p className="mt-1 text-base text-bark">
              full, {progress.done} of {progress.total} tasks done
            </p>
          </div>
        </div>

        {subjects.length === 0 && (
          <p className="mt-6 rounded-card border border-dashed border-line px-4 py-5 text-base text-bark">
            No subjects yet. Use the + button to add the first one.
          </p>
        )}

        <SectionTitle>Subjects</SectionTitle>
        <ul className="flex flex-col gap-2">
          {subjects.map((sub) => {
            const g = groups.find((x) => x.id === sub.id)!
            const done = g.cells.filter((c) => c.filled).length
            const pct = g.cells.length ? Math.round((done / g.cells.length) * 100) : 0
            return (
              <li key={sub.id}>
                <Link
                  to={`/subjects/${sub.id}`}
                  className="flex items-center gap-3 rounded-card border border-line px-4 py-3 transition-colors hover:bg-comb"
                >
                  <svg width="22" height="24" viewBox="0 0 22 24" aria-hidden className="shrink-0">
                    <path d="M11 1.5 20.5 7v10L11 22.5 1.5 17V7Z" fill={`var(--${sub.color})`} stroke={meadow[sub.color].ink} strokeWidth="2.2" strokeLinejoin="round" />
                  </svg>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-base font-bold">{sub.name}</span>
                    <span className="block text-sm text-bark">
                      {done} of {g.cells.length} tasks done
                    </span>
                    <span className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-comb-strong" aria-hidden>
                      <span className="block h-full rounded-full bg-honey" style={{ width: `${pct}%` }} />
                    </span>
                  </span>
                  <span className="text-base font-bold tabular">{pct}%</span>
                  <CaretRight size={18} className="text-bark" aria-hidden />
                </Link>
              </li>
            )
          })}
        </ul>

        <SectionTitle>Periods</SectionTitle>
        <PeriodEditor
          value={semester.periods ?? []}
          onChange={(periods) => updateSemester(semester.id, { periods })}
          semStart={semester.start}
          semEnd={semester.end}
        />
      </div>
    </div>
  )
}

export function NotFound() {
  return (
    <div>
      <ScreenHeader />
      <p className="px-5 text-base text-bark">This item no longer exists. It may have been deleted.</p>
    </div>
  )
}
