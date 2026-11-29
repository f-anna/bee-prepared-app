import { CaretRight } from '@phosphor-icons/react'
import { Link } from 'react-router'
import { useCurrentSemester, useHive } from '../../lib/selectors'
import { Skep } from './Skep'

/** Home page summary of the current semester's hive. Tapping opens the hive. */
export function HiveCard() {
  const semester = useCurrentSemester()
  const { progress } = useHive(semester?.id)
  if (!semester) return null

  return (
    <Link
      to={`/hives/${semester.id}`}
      className="group flex items-center gap-4 rounded-card bg-comb p-4 pr-3 transition-colors hover:bg-comb-strong"
      aria-label={`${semester.name} hive, ${progress.pct}% full. Open hive`}
    >
      <Skep pct={progress.pct} size={84} className="shrink-0" />
      <div className="min-w-0 flex-1">
        <p className="text-sm text-bark">{semester.name} hive</p>
        <p className="text-2xl font-bold leading-tight tabular">{progress.pct}% full</p>
        <p className="mt-1 text-sm text-bark">
          {progress.done} of {progress.total} tasks done
        </p>
      </div>
      <CaretRight size={20} className="shrink-0 text-bark group-hover:text-propolis" aria-hidden />
    </Link>
  )
}
