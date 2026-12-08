import { verifySession } from '@/data/session'
import { CompanyDashboard } from './company-dashboard'
import { SeekerDashboard } from './seeker-dashboard'

export default async function DashboardPage() {
  const user = await verifySession()
  return user.role === 'company' ? <CompanyDashboard user={user} /> : <SeekerDashboard />
}
