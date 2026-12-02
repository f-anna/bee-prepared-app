import { Bell, Clock } from '@phosphor-icons/react'
import { format, isToday, parseISO } from 'date-fns'
import { motion } from 'motion/react'
import { useId } from 'react'
import { Link } from 'react-router'
import { TASK_TYPES, type Task } from '../data/types'
import { formatTime, isOverdue } from '../lib/model'
import { meadow } from '../lib/theme'
import { useStore, useUi } from '../store/useStore'
import { Chip, cx } from './ui/controls'

/** Hexagonal check box: a task is a cell, finishing it fills the cell with honey. */
export function HexCheck({ done, onToggle, label, size = 32 }: { done: boolean; onToggle: () => void; label: string; size?: number }) {
  const clip = `hc${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={done}
      aria-label={label}
      onClick={onToggle}
      className="flex size-11 shrink-0 items-center justify-center rounded-full"
    >
      <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden>
        <clipPath id={clip}>
          <path d="M16 2 28.5 9v14L16 30 3.5 23V9Z" />
        </clipPath>
        <path d="M16 2 28.5 9v14L16 30 3.5 23V9Z" fill="var(--wax)" />
        <g clipPath={`url(#${clip})`}>
          <motion.rect
            x="0"
            width="32"
            height="32"
            fill="var(--honey)"
            initial={false}
            animate={{ y: done ? 0 : 32 }}
            transition={{ duration: 0.45, ease: [0.3, 0.7, 0.2, 1] }}
          />
        </g>
        <path
          d="M16 2 28.5 9v14L16 30 3.5 23V9Z"
          fill="none"
          stroke={done ? 'var(--honey-deep)' : 'var(--bark)'}
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <motion.path
          d="M10 16.5 14.2 20.5 22 12"
          fill="none"
          stroke="#3B2410"
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={false}
          animate={{ pathLength: done ? 1 : 0, opacity: done ? 1 : 0 }}
          transition={{ duration: 0.3, delay: done ? 0.25 : 0 }}
        />
      </svg>
    </button>
  )
}

export function TaskRow({ task, showDate = false, hideSubject = false }: { task: Task; showDate?: boolean; hideSubject?: boolean }) {
  const subject = useStore((s) => s.subjects.find((x) => x.id === task.subjectId))
  const toggleTask = useStore((s) => s.toggleTask)
  const showToast = useUi((s) => s.showToast)
  const overdue = isOverdue(task)
  const due = parseISO(task.due)
  const typeLabel = TASK_TYPES.find((t) => t.id === task.type)?.label

  const toggle = () => {
    toggleTask(task.id)
    showToast(task.done ? 'Marked as not done' : 'Done. One more cell of honey')
  }

  return (
    <li className="flex items-center gap-1 rounded-card border border-line bg-wax py-1.5 pl-1.5 pr-3">
      <HexCheck done={task.done} onToggle={toggle} label={`Mark ${task.title} as done`} />
      <Link to={`/tasks/${task.id}`} className="flex min-w-0 flex-1 items-center gap-2 self-stretch rounded-control py-1.5">
        <div className="min-w-0 flex-1">
          <p className={cx('truncate text-base font-bold', task.done && 'text-bark')}>{task.title}</p>
          <p className="mt-0.5 flex items-center gap-1.5 text-sm text-bark">
            {subject && !hideSubject && (
              <span
                className="inline-block size-2.5 shrink-0 rounded-full"
                style={{ background: meadow[subject.color].ink }}
                aria-hidden
              />
            )}
            {!hideSubject && <span className="truncate">{subject?.name}</span>}
            <Clock size={15} className={cx('shrink-0', !hideSubject && 'ml-1')} aria-hidden />
            <span className={cx('shrink-0 tabular', overdue && 'font-bold text-sting')}>
              {showDate && !isToday(due) ? format(due, 'd MMM, ') : ''}
              {formatTime(task.due)}
              {overdue && ' overdue'}
            </span>
          </p>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-1">
          <Chip>{typeLabel}</Chip>
          {task.reminders && task.reminders.length > 0 && (
            <Bell size={14} weight="fill" className="text-bark" aria-label="Custom reminders" />
          )}
        </div>
      </Link>
    </li>
  )
}
