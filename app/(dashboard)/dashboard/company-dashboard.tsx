import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { User } from '@/domain'
import {
  PostJobForm,
  editJob,
  getCompany,
  getJobsByEmployer,
  updateCompanyProfile,
} from '@/features/jobs'

type CompanyUser = Extract<User, { role: 'company' }>

export async function CompanyDashboard({ user }: { user: CompanyUser }) {
  const company = await getCompany(user.companySlug)
  if (!company) notFound()
  const jobs = await getJobsByEmployer(company.id)

  return (
    <div className="dash-grid">
      <section className="card">
        <h2 className="section-title">Post a job</h2>
        <PostJobForm />
      </section>

      <section className="card">
        <h2 className="section-title">Your jobs ({jobs.length})</h2>
        {jobs.length === 0 && <p className="hint">No jobs yet. Post the first one.</p>}
        <ul className="rows">
          {jobs.map((job) => (
            <li key={job.id} className="row">
              <form action={editJob} className="inline-form">
                <input type="hidden" name="jobId" value={job.id} />
                <input name="title" defaultValue={job.title} required minLength={5} maxLength={80} aria-label="Title" />
                <button type="submit" className="link-button">Rename</button>
              </form>
              <Link href={`/jobs/${job.id}`} className="link-button">View</Link>
            </li>
          ))}
        </ul>

        <h2 className="section-title">Company profile</h2>
        <form action={updateCompanyProfile} className="form">
          <label className="field">
            <span>Location</span>
            <input name="location" defaultValue={company.location} required />
          </label>
          <label className="field">
            <span>Team size</span>
            <input name="employeeCount" type="number" min={1} defaultValue={company.employeeCount} required />
          </label>
          <button type="submit" className="ghost-button">Save the profile</button>
        </form>
        <Link href={`/companies/${user.companySlug}`} className="link-button">View the public page</Link>
      </section>
    </div>
  )
}
