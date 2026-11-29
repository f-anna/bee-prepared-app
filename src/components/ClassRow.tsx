import { Link } from 'react-router'
import { CLASS_TYPES, type ClassSession } from '../data/types'
import { endTime } from '../lib/model'
import { meadow } from '../lib/theme'
import { useStore } from '../store/useStore'
import { cx } from './ui/controls'

export function ClassRow({ cls, now = false }: { cls: ClassSession; now?: boolean }) {
  const subject = useStore((s) => s.subjects.find((x) => x.id === cls.subjectId))
  const type = CLASS_TYPES.find((t) => t.id === cls.type)?.label
  return (
    <li>
      <Link
        to={`/classes/${cls.id}`}
        className={cx(
          'flex items-center gap-3 rounded-control px-3 py-2.5 transition-colors hover:bg-comb',
          now && 'bg-comb',
        )}
        aria-label={`${subject?.name} ${type}, ${cls.start} to ${endTime(cls)}, room ${cls.room}${now ? ', happening now' : ''}`}
      >
        <span className="w-12 shrink-0 text-base font-bold tabular">{cls.start}</span>
        <span
          className="h-9 w-1.5 shrink-0 rounded-full"
          style={{ background: subject ? meadow[subject.color].ink : undefined }}
          aria-hidden
        />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-base font-bold">{subject?.name}</span>
          <span className="block text-sm text-bark">
            {type} in {cls.room}, until {endTime(cls)}
          </span>
        </span>
        {now && <span className="rounded-full bg-honey px-2.5 py-0.5 text-xs font-bold text-on-honey">Now</span>}
      </Link>
    </li>
  )
}
