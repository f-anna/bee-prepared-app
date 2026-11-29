import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import { LogoPlaceholder } from '../components/LogoPlaceholder'
import { Button, TextField } from '../components/ui/controls'
import { useStore, useUi } from '../store/useStore'
import { splashSeen } from './Splash'

const emailOk = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)

function AuthLayout({ title, children, footer }: { title: string; children: React.ReactNode; footer: React.ReactNode }) {
  return (
    <div className="no-scrollbar flex flex-1 flex-col overflow-y-auto px-6 pb-[max(2rem,env(safe-area-inset-bottom))] pt-[max(2.5rem,env(safe-area-inset-top))]">
      <div className="flex items-center gap-3">
        <LogoPlaceholder size={44} />
        <span className="font-brand text-xl text-propolis">Bee Prepared</span>
      </div>
      <h1 className="mt-10 text-2xl font-bold">{title}</h1>
      <div className="mt-6 flex-1">{children}</div>
      <p className="mt-8 text-center text-base text-bark">{footer}</p>
    </div>
  )
}

export function Login() {
  const navigate = useNavigate()
  const signIn = useStore((s) => s.signIn)
  const showToast = useUi((s) => s.showToast)
  // prefilled demo account so the prototype can be shown quickly
  const [email, setEmail] = useState('bob@gmail.com')
  const [password, setPassword] = useState('honeycomb')
  const [tried, setTried] = useState(false)

  const emailErr = tried && !emailOk(email) ? 'Enter an email like name@example.com.' : undefined
  const pwErr = tried && password.length < 8 ? 'Your password has at least 8 characters.' : undefined

  const submit = (e: FormEvent) => {
    e.preventDefault()
    setTried(true)
    if (!emailOk(email) || password.length < 8) return
    splashSeen.current = true
    signIn(email)
    navigate('/', { replace: true })
  }

  return (
    <AuthLayout
      title="Log in"
      footer={
        <>
          Don’t have an account?{' '}
          <Link to="/register" className="font-bold text-propolis underline underline-offset-4">
            Create one
          </Link>
        </>
      }
    >
      <form onSubmit={submit} noValidate className="flex flex-col gap-4">
        <TextField
          label="Email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          valid={emailOk(email)}
          error={emailErr}
        />
        <TextField
          label="Password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={pwErr}
        />
        <button
          type="button"
          onClick={() => showToast(`Reset link sent to ${emailOk(email) ? email : 'your email'}`)}
          className="-mt-1 self-end rounded px-1 py-2 text-sm font-bold text-propolis underline underline-offset-4"
        >
          Forgot password?
        </button>
        <Button type="submit" block className="mt-4">
          Log in
        </Button>
      </form>
    </AuthLayout>
  )
}

export function Register() {
  const navigate = useNavigate()
  const register = useStore((s) => s.register)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [tried, setTried] = useState(false)

  const nameOk = name.trim().length > 0
  const ok = nameOk && emailOk(email) && password.length >= 8

  const submit = (e: FormEvent) => {
    e.preventDefault()
    setTried(true)
    if (!ok) return
    splashSeen.current = true
    register(name.trim(), email)
    navigate('/', { replace: true })
  }

  return (
    <AuthLayout
      title="Create account"
      footer={
        <>
          Already have an account?{' '}
          <Link to="/login" className="font-bold text-propolis underline underline-offset-4">
            Log in
          </Link>
        </>
      }
    >
      <form onSubmit={submit} noValidate className="flex flex-col gap-4">
        <TextField
          label="Name"
          autoComplete="given-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          valid={nameOk}
          error={tried && !nameOk ? 'Enter your name.' : undefined}
        />
        <TextField
          label="Email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          valid={emailOk(email)}
          error={tried && !emailOk(email) ? 'Enter an email like name@example.com.' : undefined}
        />
        <TextField
          label="Password"
          type="password"
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          hint={tried && password.length < 8 ? undefined : 'At least 8 characters.'}
          error={tried && password.length < 8 ? 'Use at least 8 characters.' : undefined}
        />
        <Button type="submit" block className="mt-4">
          Create account
        </Button>
      </form>
    </AuthLayout>
  )
}
