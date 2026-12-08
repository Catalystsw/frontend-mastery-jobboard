// #placeholder
// #region solution step-6
import { Suspense } from 'react'
// #endregion
import { verifySession } from '@/data/session'
import { CompanyDashboard } from './company-dashboard'
import { SeekerDashboard } from './seeker-dashboard'

// #placeholder export default async function DashboardPage() {
// #region solution step-6
export default function DashboardPage() {
  return (
    <Suspense fallback={<p className="empty">Loading your dashboard…</p>}>
      <Dashboard />
    </Suspense>
  )
}

async function Dashboard() {
  // #endregion
  const user = await verifySession()
  return user.role === 'company' ? <CompanyDashboard user={user} /> : <SeekerDashboard />
}
