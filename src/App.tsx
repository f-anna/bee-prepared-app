import { MotionConfig } from 'motion/react'
import type { ReactNode } from 'react'
import { HashRouter, Navigate, Route, Routes } from 'react-router'
import { AppShell } from './components/layout/AppShell'
import { PhoneFrame } from './components/layout/PhoneFrame'
import { useApplyTheme } from './lib/theme'
import { Login, Register } from './screens/Auth'
import { Calendar } from './screens/Calendar'
import { ClassDetail, TaskDetail } from './screens/Details'
import { Focus, FocusSession } from './screens/Focus'
import { Hive, Hives } from './screens/Hives'
import { Home } from './screens/Home'
import { Profile, Settings } from './screens/Profile'
import { Splash, splashSeen } from './screens/Splash'
import { Subject } from './screens/Subject'
import { useStore } from './store/useStore'

/** Shows the splash once per page load, then requires a (fake) sign-in. */
function RequireAuth({ children }: { children: ReactNode }) {
  const signedIn = useStore((s) => s.signedIn)
  if (!splashSeen.current) return <Navigate to="/splash" replace />
  if (!signedIn) return <Navigate to="/login" replace />
  return children
}

export default function App() {
  useApplyTheme()
  return (
    <MotionConfig reducedMotion="user">
      <HashRouter>
        <PhoneFrame>
          <Routes>
            <Route path="/splash" element={<Splash />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route
              path="/focus/session"
              element={
                <RequireAuth>
                  <FocusSession />
                </RequireAuth>
              }
            />
            <Route
              element={
                <RequireAuth>
                  <AppShell />
                </RequireAuth>
              }
            >
              <Route index element={<Home />} />
              <Route path="calendar" element={<Calendar />} />
              <Route path="hives" element={<Hives />} />
              <Route path="hives/:id" element={<Hive />} />
              <Route path="subjects/:id" element={<Subject />} />
              <Route path="tasks/:id" element={<TaskDetail />} />
              <Route path="classes/:id" element={<ClassDetail />} />
              <Route path="focus" element={<Focus />} />
              <Route path="profile" element={<Profile />} />
              <Route path="settings" element={<Settings />} />
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </PhoneFrame>
      </HashRouter>
    </MotionConfig>
  )
}
