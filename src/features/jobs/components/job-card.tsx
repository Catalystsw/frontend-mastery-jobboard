import Link from 'next/link'
import type { Job } from '@/domain'
import { employerOf } from '@/data/fixtures/employers'
import { NOW, SENIORITY_LABEL, WORK_MODE_LABEL, formatPostedAt, formatSalary, initials } from '../format'

export function JobCard({ job }: { job: Job }) {
  const employer = employerOf(job)
  return (
    <Link href={`/jobs/${job.id}`} className="job-card">
      <span className="logo" aria-hidden="true">{initials(employer.name)}</span>
      <span className="job-main">
        <span className="job-title">{job.title}</span>
        <span className="job-employer">
          {employer.name} · {job.location}
        </span>
        <span className="chips">
          <span className="chip">{WORK_MODE_LABEL[job.workMode]}</span>
          <span className="chip">{SENIORITY_LABEL[job.seniority]}</span>
          {job.skills.slice(0, 2).map((skill) => (
            <span key={skill} className="chip subtle">{skill}</span>
          ))}
        </span>
      </span>
      <span className="job-meta">
        <span className="salary">{formatSalary(job.salary)}</span>
        <span className="posted">{formatPostedAt(job, NOW)}</span>
      </span>
    </Link>
  )
}
