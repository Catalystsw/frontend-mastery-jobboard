import type { ReactNode } from 'react'
import { verifySession } from '@/data/session'
import { logout } from '@/features/auth'

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  const user = await verifySession()
  return (
    <>
      <div className="dash-head">
        <h1 className="page-title">Dashboard</h1>
        <p className="hint">Signed in as {user.name}</p>
        <form action={logout}>
          <button type="submit" className="ghost-button">Log out</button>
        </form>
      </div>
      {children}
    </>
  )
}
