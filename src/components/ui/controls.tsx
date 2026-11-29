import { Check, Eye, EyeSlash, CaretDown } from '@phosphor-icons/react'
import { useId, useState, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react'

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ')
export { cx }

/* ---------------------------------------------------------------- Button */

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger'

const variants: Record<Variant, string> = {
  primary: 'bg-honey text-on-honey font-bold hover:bg-honey-deep active:translate-y-px',
  secondary: 'bg-comb text-propolis font-bold border border-line hover:bg-comb-strong',
  ghost: 'text-propolis font-bold hover:bg-comb',
  danger: 'bg-sting text-on-sting font-bold hover:opacity-90',
}

export function Button({
  variant = 'primary',
  block,
  icon,
  className,
  children,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; block?: boolean; icon?: ReactNode }) {
  return (
    <button
      type="button"
      {...rest}
      className={cx(
        'inline-flex min-h-12 items-center justify-center gap-2 rounded-control px-5 text-base transition-colors disabled:cursor-not-allowed disabled:opacity-50',
        variants[variant],
        block && 'w-full',
        className,
      )}
    >
      {icon}
      {children}
    </button>
  )
}

export function IconButton({
  label,
  className,
  children,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      {...rest}
      className={cx(
        'inline-flex size-11 shrink-0 items-center justify-center rounded-full text-propolis transition-colors hover:bg-comb',
        className,
      )}
    >
      {children}
    </button>
  )
}

/* ---------------------------------------------------------------- Fields */

const boxBase =
  'relative flex items-center rounded-control border-2 bg-wax px-4 transition-colors focus-within:border-propolis'

export function TextField({
  label,
  valid,
  error,
  hint,
  className,
  type = 'text',
  ...rest
}: InputHTMLAttributes<HTMLInputElement> & { label: string; valid?: boolean; error?: string; hint?: string }) {
  const id = useId()
  const [show, setShow] = useState(false)
  const isPassword = type === 'password'
  return (
    <div className={className}>
      <div className={cx(boxBase, 'min-h-16', error ? 'border-sting' : 'border-line')}>
        <div className="flex min-w-0 flex-1 flex-col py-2">
          <label htmlFor={id} className="text-xs text-bark">
            {label}
          </label>
          <input
            id={id}
            type={isPassword && show ? 'text' : type}
            aria-invalid={!!error || undefined}
            aria-describedby={error || hint ? `${id}-msg` : undefined}
            {...rest}
            className="w-full bg-transparent text-base text-propolis outline-none placeholder:text-bark/70 focus-visible:shadow-none focus-visible:outline-none"
          />
        </div>
        {isPassword ? (
          <button
            type="button"
            onClick={() => setShow((v) => !v)}
            aria-label={show ? 'Hide password' : 'Show password'}
            aria-pressed={show}
            className="-mr-2 flex size-11 items-center justify-center rounded-full text-bark hover:text-propolis"
          >
            {show ? <Eye size={22} /> : <EyeSlash size={22} />}
          </button>
        ) : (
          valid && <Check size={22} weight="bold" className="text-propolis" aria-label="Looks good" />
        )}
      </div>
      {(error || hint) && (
        <p id={`${id}-msg`} className={cx('mt-1.5 px-1 text-xs', error ? 'text-sting' : 'text-bark')}>
          {error ?? hint}
        </p>
      )}
    </div>
  )
}

export function TextArea({ label, ...rest }: TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string }) {
  const id = useId()
  return (
    <div className={cx(boxBase, 'border-line')}>
      <div className="flex min-w-0 flex-1 flex-col py-2">
        <label htmlFor={id} className="text-xs text-bark">
          {label}
        </label>
        <textarea
          id={id}
          rows={3}
          {...rest}
          className="w-full resize-none bg-transparent text-base text-propolis outline-none placeholder:text-bark/70 focus-visible:shadow-none focus-visible:outline-none"
        />
      </div>
    </div>
  )
}

export function SelectField({
  label,
  children,
  className,
  ...rest
}: SelectHTMLAttributes<HTMLSelectElement> & { label: string }) {
  const id = useId()
  return (
    <div className={cx(boxBase, 'min-h-16 border-line', className)}>
      <div className="flex min-w-0 flex-1 flex-col py-2">
        <label htmlFor={id} className="text-xs text-bark">
          {label}
        </label>
        <select
          id={id}
          {...rest}
          className="w-full appearance-none bg-transparent pr-6 text-base text-propolis outline-none focus-visible:shadow-none focus-visible:outline-none"
        >
          {children}
        </select>
      </div>
      <CaretDown size={18} className="pointer-events-none absolute right-4 text-bark" aria-hidden />
    </div>
  )
}

/* ---------------------------------------------------------------- Segmented */

export function Segmented<T extends string>({
  label,
  options,
  value,
  onChange,
  className,
  size = 'md',
}: {
  label: string
  options: { id: T; label: string; icon?: ReactNode }[]
  value: T
  onChange: (v: T) => void
  className?: string
  size?: 'sm' | 'md'
}) {
  return (
    <div role="radiogroup" aria-label={label} className={cx('flex rounded-full bg-comb p-1', className)}>
      {options.map((o) => {
        const active = o.id === value
        return (
          <button
            key={o.id}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(o.id)}
            className={cx(
              'flex flex-1 items-center justify-center gap-1.5 rounded-full font-bold transition-colors',
              size === 'sm' ? 'min-h-9 px-3 text-sm' : 'min-h-11 px-4 text-sm',
              active ? 'bg-honey text-on-honey shadow-[0_1px_3px_rgb(var(--shadow)/0.25)]' : 'text-bark hover:text-propolis',
            )}
          >
            {o.icon}
            {o.label}
          </button>
        )
      })}
    </div>
  )
}

/* ---------------------------------------------------------------- Switch */

export function Switch({
  checked,
  onChange,
  label,
}: {
  checked: boolean
  onChange: (v: boolean) => void
  label: string
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={cx(
        'relative inline-flex h-8 w-13 shrink-0 items-center rounded-full border-2 transition-colors',
        checked ? 'border-honey-deep bg-honey' : 'border-line bg-comb-strong',
      )}
    >
      <span
        className={cx(
          'inline-block size-6 rounded-full bg-wax shadow transition-transform',
          checked ? 'translate-x-5.5' : 'translate-x-0.5',
        )}
        style={{ boxShadow: '0 1px 3px rgb(var(--shadow) / .35)' }}
      />
    </button>
  )
}

/* ---------------------------------------------------------------- Chip */

export function Chip({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={cx(
        'inline-flex items-center gap-1 whitespace-nowrap rounded-full border border-line bg-wax px-2.5 py-0.5 text-xs font-medium text-propolis',
        className,
      )}
    >
      {children}
    </span>
  )
}

/* ---------------------------------------------------------------- Section heading */

export function SectionTitle({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="mb-2 mt-6 flex items-center justify-between">
      <h2 className="text-lg font-bold text-propolis">{children}</h2>
      {action}
    </div>
  )
}
