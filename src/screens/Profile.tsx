import { CaretRight, Gear, Moon, PencilSimple, SignOut, Sun, Trash } from '@phosphor-icons/react'
import { useEffect, useState, type ReactNode } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { ScreenHeader } from '../components/layout/ScreenHeader'
import { ReminderEditor } from '../components/ReminderEditor'
import { Button, IconButton, Segmented, SelectField, Switch, TextField, cx } from '../components/ui/controls'
import { Dialog, Sheet } from '../components/ui/overlays'
import type { CalendarView, ThemeSetting } from '../data/types'
import { focusStats, formatMinutes, progress } from '../lib/model'
import { useStore, useUi } from '../store/useStore'
import { Avatar } from './Home'

export function Profile() {
  const navigate = useNavigate()
  const user = useStore((s) => s.user)
  const tasks = useStore((s) => s.tasks)
  const sessions = useStore((s) => s.focusSessions)
  const settings = useStore((s) => s.settings)
  const { updateSettings, signOut, deleteAccount, updateUser } = useStore.getState()
  const showToast = useUi((s) => s.showToast)
  const [confirm, setConfirm] = useState(false)
  const [editing, setEditing] = useState(false)
  const [name, setName] = useState(user.name)

  const p = progress(tasks)
  const stats = focusStats(sessions, settings.dailyGoalMinutes)
  const totalFocus = sessions.reduce((a, s) => a + s.minutes, 0)

  return (
    <div>
      <ScreenHeader
        title="Profile"
        action={
          <IconButton label="Edit name" onClick={() => { setName(user.name); setEditing(true) }}>
            <PencilSimple size={22} />
          </IconButton>
        }
      />
      <div className="px-5">
        <div className="flex flex-col items-center rounded-card bg-comb px-4 pb-5 pt-6 text-center">
          <Avatar name={user.name} size={88} />
          <h1 className="mt-3 text-2xl font-bold">{user.name}</h1>
          <p className="text-base text-bark">{user.email}</p>
          <dl className="mt-5 grid w-full grid-cols-3 divide-x divide-line">
            <div>
              <dt className="text-xs text-bark">Tasks done</dt>
              <dd className="text-lg font-bold tabular">{p.done}</dd>
            </div>
            <div>
              <dt className="text-xs text-bark">Honey jars</dt>
              <dd className="text-lg font-bold tabular">{stats.jars}</dd>
            </div>
            <div>
              <dt className="text-xs text-bark">Focus time</dt>
              <dd className="text-lg font-bold tabular">{Math.round(totalFocus / 60)} h</dd>
            </div>
          </dl>
        </div>

        <h2 className="mb-2 mt-6 text-lg font-bold">Appearance</h2>
        <Segmented<ThemeSetting>
          label="Appearance"
          value={settings.theme}
          onChange={(theme) => updateSettings({ theme })}
          options={[
            { id: 'light', label: 'Light', icon: <Sun size={18} /> },
            { id: 'dark', label: 'Dark', icon: <Moon size={18} /> },
          ]}
        />

        <ul className="mt-6 flex flex-col">
          <Row to="/settings" icon={<Gear size={22} />} label="Settings" />
          <Row
            icon={<SignOut size={22} />}
            label="Log out"
            onClick={() => {
              signOut()
              navigate('/login', { replace: true })
            }}
          />
          <Row icon={<Trash size={22} />} label="Delete account" danger onClick={() => setConfirm(true)} />
        </ul>
      </div>

      <Sheet open={editing} onClose={() => setEditing(false)} title="Change name">
        <form
          className="flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault()
            if (!name.trim()) return
            updateUser({ name: name.trim() })
            setEditing(false)
            showToast('Name saved')
          }}
        >
          <TextField label="Name" data-autofocus value={name} onChange={(e) => setName(e.target.value)} error={!name.trim() ? 'Enter your name.' : undefined} />
          <Button type="submit" block>
            Save name
          </Button>
        </form>
      </Sheet>

      <Dialog
        open={confirm}
        onClose={() => setConfirm(false)}
        title="Delete your account?"
        actions={
          <>
            <Button
              variant="danger"
              block
              onClick={() => {
                deleteAccount()
                navigate('/login', { replace: true })
              }}
            >
              Delete account
            </Button>
            <Button variant="ghost" block onClick={() => setConfirm(false)}>
              Keep account
            </Button>
          </>
        }
      >
        All your hives, tasks, classes and {formatMinutes(totalFocus)} of focus history will be deleted. This can’t be undone.
      </Dialog>
    </div>
  )
}

function Row({ icon, label, to, onClick, danger, chevron }: { icon?: ReactNode; label: string; to?: string; onClick?: () => void; danger?: boolean; chevron?: boolean }) {
  const cls = cx(
    'flex min-h-14 w-full items-center gap-3 rounded-control px-2 text-left text-base transition-colors hover:bg-comb',
    danger ? 'font-bold text-sting' : 'text-propolis',
  )
  const inner = (
    <>
      {icon}
      <span className="flex-1">{label}</span>
      {(to || chevron) && <CaretRight size={18} className="text-bark" aria-hidden />}
    </>
  )
  return (
    <li>
      {to ? (
        <Link to={to} className={cls}>
          {inner}
        </Link>
      ) : (
        <button type="button" onClick={onClick} className={cls}>
          {inner}
        </button>
      )}
    </li>
  )
}

function Group({ id, title, children }: { id?: string; title: string; children: ReactNode }) {
  return (
    <section id={id} className="mt-6 scroll-mt-16">
      <h2 className="mb-2 px-2 text-base font-bold text-bark">{title}</h2>
      <div className="flex flex-col gap-3">{children}</div>
    </section>
  )
}

export function Settings() {
  const { hash } = useLocation()
  const settings = useStore((s) => s.settings)
  const { updateSettings, resetDemo } = useStore.getState()
  const showToast = useUi((s) => s.showToast)
  const [resetOpen, setResetOpen] = useState(false)

  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView({ block: 'start' })
  }, [hash])

  return (
    <div>
      <ScreenHeader title="Settings" fallback="/profile" />
      <div className="px-5">
        <Group title="Account">
          <SelectField label="Language" value="en" onChange={() => showToast('More languages are coming soon')}>
            <option value="en">English</option>
            <option value="hu">Magyar (coming soon)</option>
          </SelectField>
          <ul>
            <Row label="Change password" onClick={() => showToast('Password change link sent to your email')} chevron />
            <Row label="Privacy policy" onClick={() => showToast('Opens the privacy policy in the browser')} chevron />
          </ul>
        </Group>

        <Group title="Calendar">
          <SelectField label="Default view" value={settings.defaultCalendarView} onChange={(e) => updateSettings({ defaultCalendarView: e.target.value as CalendarView })}>
            <option value="day">Day</option>
            <option value="week">Week</option>
            <option value="month">Month</option>
          </SelectField>
          <SelectField label="Default class length" value={settings.defaultClassDuration} onChange={(e) => updateSettings({ defaultClassDuration: Number(e.target.value) })}>
            {[45, 60, 90, 120].map((m) => (
              <option key={m} value={m}>
                {formatMinutes(m)}
              </option>
            ))}
          </SelectField>
          <SelectField label="Week starts on" value={settings.weekStartsOn} onChange={(e) => updateSettings({ weekStartsOn: Number(e.target.value) as 0 | 1 })}>
            <option value={1}>Monday</option>
            <option value={0}>Sunday</option>
          </SelectField>
        </Group>

        <Group id="notifications" title="Default task reminders">
          <p className="px-2 text-sm text-bark">Every task uses these unless you set its own reminders.</p>
          <div className="rounded-card bg-comb p-4">
            <ReminderEditor value={settings.defaultReminders} onChange={(defaultReminders) => updateSettings({ defaultReminders })} />
          </div>
          <Button
            variant="secondary"
            onClick={() => {
              const r = settings.defaultReminders[0]
              showToast(r ? `Preview: Physics homework is due in ${r.amount} ${r.amount === 1 ? r.unit.slice(0, -1) : r.unit}` : 'No default reminders set')
            }}
          >
            Preview a reminder
          </Button>
        </Group>

        <Group title="Focus">
          <SelectField label="Daily goal" value={settings.dailyGoalMinutes} onChange={(e) => updateSettings({ dailyGoalMinutes: Number(e.target.value) })}>
            {[30, 60, 90, 120, 180, 240].map((m) => (
              <option key={m} value={m}>
                {formatMinutes(m)}
              </option>
            ))}
          </SelectField>
          <div className="flex min-h-14 items-center justify-between gap-3 px-2">
            <span className="text-base">Sounds</span>
            <Switch label="Sounds" checked={settings.sounds} onChange={(sounds) => updateSettings({ sounds })} />
          </div>
        </Group>

        <Group title="Prototype">
          <div className="flex min-h-14 items-center justify-between gap-3 px-2">
            <span>
              <span className="block text-base">Fast focus timers</span>
              <span className="block text-sm text-bark">For demos: a minute passes every second</span>
            </span>
            <Switch label="Fast focus timers" checked={settings.fastTimers} onChange={(fastTimers) => updateSettings({ fastTimers })} />
          </div>
          <Button variant="secondary" onClick={() => setResetOpen(true)}>
            Reset demo data
          </Button>
        </Group>
      </div>

      <Dialog
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        title="Reset demo data?"
        actions={
          <>
            <Button
              block
              onClick={() => {
                resetDemo()
                setResetOpen(false)
                showToast('Demo data restored')
              }}
            >
              Reset demo data
            </Button>
            <Button variant="ghost" block onClick={() => setResetOpen(false)}>
              Cancel
            </Button>
          </>
        }
      >
        Everything you added or changed goes back to the original sample semester.
      </Dialog>
    </div>
  )
}
