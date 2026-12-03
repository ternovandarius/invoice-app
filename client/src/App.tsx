import type { ReactNode } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router'
import LoginPage from './features/auth/LoginPage'
import RegisterPage from './features/auth/RegisterPage'
import InvoicesPage from './features/invoices/InvoicesPage'
import { useAppSelector } from './store'

function RequireAuth({ children }: { children: ReactNode }) {
  const isLoggedIn = useAppSelector((s) => !!s.auth.token)
  const location = useLocation()
  if (!isLoggedIn) return <Navigate to="/login" replace state={{ from: location.pathname }} />
  return children
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route
        path="/invoices"
        element={
          <RequireAuth>
            <InvoicesPage />
          </RequireAuth>
        }
      />
      <Route path="*" element={<Navigate to="/invoices" replace />} />
    </Routes>
  )
}