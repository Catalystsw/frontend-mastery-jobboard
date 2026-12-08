import { Suspense } from 'react'
import { verifySession } from '@/data/session'
import { CompanyDashboard } from './company-dashboard'
import { SeekerDashboard } from './seeker-dashboard'

export default function DashboardPage() {
  return (
    <Suspense fallback={<p className="empty">Loading your dashboard…</p>}>
      <Dashboard />
    </Suspense>
  )
}

async function Dashboard() {
  const user = await verifySession()
  return user.role === 'company' ? <CompanyDashboard user={user} /> : <SeekerDashboard />
}
