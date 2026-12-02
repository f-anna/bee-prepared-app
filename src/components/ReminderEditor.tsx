import { BellSimple, Plus, X } from '@phosphor-icons/react'
import type { Reminder, ReminderUnit } from '../data/types'
import { IconButton } from './ui/controls'

const UNITS: ReminderUnit[] = ['minutes', 'hours', 'days']

/** Edit a list of "N units before" reminders. */
export function ReminderEditor({ value, onChange }: { value: Reminder[]; onChange: (v: Reminder[]) => void }) {
  const set = (i: number, patch: Partial<Reminder>) => onChange(value.map((r, j) => (j === i ? { ...r, ...patch } : r)))
  return (
    <div className="flex flex-col gap-2">
      {value.length === 0 && <p className="text-sm text-bark">No reminders for this task.</p>}
      <ul className="flex flex-col gap-2">
        {value.map((r, i) => (
          <li key={i} className="flex items-center gap-2 rounded-control border-2 border-line bg-wax py-1 pl-3 pr-1">
            <BellSimple size={18} weight="fill" className="shrink-0 text-bark" aria-hidden />
            <label className="sr-only" htmlFor={`rem-amt-${i}`}>
              Reminder {i + 1} amount
            </label>
            <input
              id={`rem-amt-${i}`}
              type="number"
              min={1}
              max={99}
              inputMode="numeric"
              value={r.amount}
              onChange={(e) => set(i, { amount: Math.max(1, Math.min(99, Number(e.target.value) || 1)) })}
              className="h-10 w-12 rounded-lg bg-comb text-center text-base font-bold tabular outline-none"
            />
            <label className="sr-only" htmlFor={`rem-unit-${i}`}>
              Reminder {i + 1} unit
            </label>
            <select
              id={`rem-unit-${i}`}
              value={r.unit}
              onChange={(e) => set(i, { unit: e.target.value as ReminderUnit })}
              className="h-10 rounded-lg bg-comb px-2 text-base outline-none"
            >
              {UNITS.map((u) => (
                <option key={u} value={u}>
                  {r.amount === 1 ? u.slice(0, -1) : u}
                </option>
              ))}
            </select>
            <span className="flex-1 text-base text-bark">before</span>
            <IconButton label={`Remove reminder ${i + 1}`} onClick={() => onChange(value.filter((_, j) => j !== i))}>
              <X size={18} />
            </IconButton>
          </li>
        ))}
      </ul>
      {value.length < 5 && (
        <button
          type="button"
          onClick={() => onChange([...value, { amount: 1, unit: 'hours' }])}
          className="flex min-h-11 items-center gap-2 self-start rounded-control px-2 text-base font-bold text-propolis hover:bg-comb"
        >
          <Plus size={18} weight="bold" /> Add reminder
        </button>
      )}
    </div>
  )
}
