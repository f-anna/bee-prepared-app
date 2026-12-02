import { Plus, X } from '@phosphor-icons/react'
import { addDays, format, parseISO } from 'date-fns'
import { PERIOD_KINDS, type PeriodKind, type SemesterPeriod } from '../data/types'
import { periodError } from '../lib/model'
import { IconButton, SelectField, TextField } from './ui/controls'

const iso = (d: Date) => format(d, 'yyyy-MM-dd')

/**
 * Mark parts of a semester as study period, break or exam period.
 * Days not covered by any period count as study period.
 */
export function PeriodEditor({
  value,
  onChange,
  semStart,
  semEnd,
  showErrors = true,
}: {
  value: SemesterPeriod[]
  onChange: (v: SemesterPeriod[]) => void
  semStart: string
  semEnd: string
  showErrors?: boolean
}) {
  const set = (i: number, patch: Partial<SemesterPeriod>) => onChange(value.map((p, j) => (j === i ? { ...p, ...patch } : p)))

  const add = () => {
    // continue right after the latest period, one week long, kept inside the semester
    const lastEnd = value.reduce((m, p) => (p.end > m ? p.end : m), '')
    let start = lastEnd ? iso(addDays(parseISO(lastEnd), 1)) : semStart
    if (start > semEnd) start = semEnd
    let end = iso(addDays(parseISO(start), 6))
    if (end > semEnd) end = semEnd
    const kind: PeriodKind = value.some((p) => p.kind === 'break') ? 'exam' : 'break'
    onChange([...value, { kind, start, end }])
  }

  return (
    <div className="flex flex-col gap-2">
      {value.length === 0 && <p className="px-1 text-sm text-bark">The whole semester is study period. Add a break or an exam period if it has one.</p>}
      <ul className="flex flex-col gap-2">
        {value.map((p, i) => {
          const error = showErrors ? periodError(p, semStart, semEnd) : undefined
          return (
            <li key={i} className="rounded-card border-2 border-line bg-wax p-2">
              <div className="flex items-center gap-1">
                <SelectField
                  label={`Period ${i + 1}`}
                  className="flex-1 border-0 px-2"
                  value={p.kind}
                  onChange={(e) => set(i, { kind: e.target.value as PeriodKind })}
                >
                  {PERIOD_KINDS.map((k) => (
                    <option key={k.id} value={k.id}>
                      {k.label}
                    </option>
                  ))}
                </SelectField>
                <IconButton label={`Remove period ${i + 1}`} onClick={() => onChange(value.filter((_, j) => j !== i))}>
                  <X size={18} />
                </IconButton>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <TextField label="First day" type="date" min={semStart} max={semEnd} value={p.start} onChange={(e) => set(i, { start: e.target.value })} />
                <TextField label="Last day" type="date" min={semStart} max={semEnd} value={p.end} onChange={(e) => set(i, { end: e.target.value })} />
              </div>
              {error && <p className="mt-1.5 px-1 text-xs text-sting">{error}</p>}
            </li>
          )
        })}
      </ul>
      <button
        type="button"
        onClick={add}
        className="flex min-h-11 items-center gap-2 self-start rounded-control px-2 text-base font-bold text-propolis hover:bg-comb"
      >
        <Plus size={18} weight="bold" /> Add period
      </button>
    </div>
  )
}
