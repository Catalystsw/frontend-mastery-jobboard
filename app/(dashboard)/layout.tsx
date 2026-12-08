// #placeholder import type { ReactNode } from 'react'
// #region solution step-6
import type { Metadata } from 'next'
import { Suspense, type ReactNode } from 'react'
// #endregion
import { verifySession } from '@/data/session'
import { logout } from '@/features/auth'

// #placeholder
// #region solution step-6
// Private pages: no search engine should list them.
export const metadata: Metadata = {
  title: 'Dashboard',
  robots: { index: false, follow: false },
}

// #endregion
// #placeholder export default async function DashboardLayout({ children }: { children: ReactNode }) {
// #placeholder   const user = await verifySession()
// #region solution step-6
export default function DashboardLayout({ children }: { children: ReactNode }) {
  // #endregion
  return (
    <>
      <div className="dash-head">
        <h1 className="page-title">Dashboard</h1>
        {/* #placeholder <p className="hint">Signed in as {user.name}</p> */}
        {/* #region solution step-6 */}
        <Suspense fallback={<p className="hint">Checking your session…</p>}>
          <SignedInAs />
        </Suspense>
        {/* #endregion */}
        <form action={logout}>
          <button type="submit" className="ghost-button">Log out</button>
        </form>
      </div>
      {children}
    </>
  )
}
// #placeholder
// #region solution step-6

// The cookie is only known when a request arrives. Inside <Suspense>, only this line waits for it.
async function SignedInAs() {
  const user = await verifySession()
  return <p className="hint">Signed in as {user.name}</p>
}
// #endregion
