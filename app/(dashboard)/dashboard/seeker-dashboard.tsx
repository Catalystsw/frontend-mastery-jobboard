import Link from 'next/link'
import { getMyApplications, getMySavedJobs, withdraw } from '@/features/applications'

const STATUS_LABEL = {
  draft: 'Draft',
  submitted: 'Submitted',
  'in-review': 'In review',
  rejected: 'Not selected',
  offer: 'Offer',
} as const

export async function SeekerDashboard() {
  const [applications, saved] = await Promise.all([getMyApplications(), getMySavedJobs()])

  return (
    <div className="dash-grid">
      <section className="card">
        <h2 className="section-title">My applications ({applications.length})</h2>
        {applications.length === 0 && <p className="hint">Nothing yet. Apply from a job&apos;s page.</p>}
        <ul className="rows">
          {applications.map(({ application, job }) => (
            <li key={job.id} className="row">
              <Link href={`/jobs/${job.id}`}>{job.title}</Link>
              <span className="chip">{STATUS_LABEL[application.status]}</span>
              <form action={withdraw}>
                <input type="hidden" name="jobId" value={job.id} />
                <button type="submit" className="link-button">Withdraw</button>
              </form>
            </li>
          ))}
        </ul>
      </section>

      <section className="card">
        <h2 className="section-title">Saved jobs ({saved.length})</h2>
        {saved.length === 0 && <p className="hint">Nothing saved yet.</p>}
        <ul className="rows">
          {saved.map((job) => (
            <li key={job.id} className="row">
              <Link href={`/jobs/${job.id}`}>{job.title}</Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
