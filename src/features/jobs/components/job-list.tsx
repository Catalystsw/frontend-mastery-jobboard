import type { Job } from '@/domain'
import { JobCard } from './job-card'

export function JobList({ jobs }: { jobs: Job[] }) {
  if (jobs.length === 0) {
    return (
      <div className="empty">
        <strong>No roles match.</strong>
        <p>Try a broader search, or clear a filter.</p>
      </div>
    )
  }

  return (
    <ul className="job-list">
      {jobs.map((job) => (
        <li key={job.id}>
          <JobCard job={job} />
        </li>
      ))}
    </ul>
  )
}

/** What the list looks like while the real one is on its way. */
export function JobListSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <ul className="job-list" aria-busy="true">
      {Array.from({ length: rows }, (_, index) => (
        <li key={index} className="job-card skeleton">
          <span className="sk sk-avatar" />
          <span className="sk-lines">
            <span className="sk sk-line lg" />
            <span className="sk sk-line md" />
            <span className="sk sk-line sm" />
          </span>
        </li>
      ))}
    </ul>
  )
}
