import type { Metadata } from 'next'
import { Suspense, type ReactNode } from 'react'
import { verifySession } from '@/data/session'
import { logout } from '@/features/auth'

// Private pages: no search engine should list them.
export const metadata: Metadata = {
  title: 'Dashboard',
  robots: { index: false, follow: false },
}

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <div className="dash-head">
        <h1 className="page-title">Dashboard</h1>
        <Suspense fallback={<p className="hint">Checking your session…</p>}>
          <SignedInAs />
        </Suspense>
        <form action={logout}>
          <button type="submit" className="ghost-button">Log out</button>
        </form>
      </div>
      {children}
    </>
  )
}

// The cookie is only known when a request arrives. Inside <Suspense>, only this line waits for it.
async function SignedInAs() {
  const user = await verifySession()
  return <p className="hint">Signed in as {user.name}</p>
}
