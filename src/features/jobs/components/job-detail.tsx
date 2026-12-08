import Link from 'next/link'
import type { ReactNode } from 'react'
import type { Job } from '@/domain'
import { employerOf, slugOf } from '@/data/fixtures/employers'
import { NOW, SENIORITY_LABEL, WORK_MODE_LABEL, formatPostedAt, formatSalary, initials } from '../format'

interface Props {
  job: Job
  /** The apply button and the save toggle. They belong to the applications feature. */
  actions: ReactNode
}

export function JobDetail({ job, actions }: Props) {
  const employer = employerOf(job)

  return (
    <article className="detail-card">
      <div className="detail-head">
        <span className="logo lg" aria-hidden="true">{initials(employer.name)}</span>
        <div>
          <h1>{job.title}</h1>
          <p className="detail-employer">
            <Link href={`/companies/${slugOf(employer)}`}>{employer.name}</Link> · {job.location}
          </p>
        </div>
      </div>

      <dl className="detail-grid">
        <div>
          <dt>Salary</dt>
          <dd>{formatSalary(job.salary)}</dd>
        </div>
        <div>
          <dt>Work mode</dt>
          <dd>{WORK_MODE_LABEL[job.workMode]}</dd>
        </div>
        <div>
          <dt>Level</dt>
          <dd>{SENIORITY_LABEL[job.seniority]}</dd>
        </div>
        <div>
          <dt>Applicants</dt>
          <dd>{job.applicantCount}</dd>
        </div>
      </dl>

      <div className="detail-section">
        <h3>Stack</h3>
        <div className="chips">
          {job.skills.map((skill) => (
            <span key={skill} className="chip">{skill}</span>
          ))}
        </div>
      </div>

      <div className="detail-section">
        <h3>About the role</h3>
        <p>
          You&apos;ll own the interfaces {employer.name} ships to production: architecture,
          accessibility and performance included. Expect to defend your rendering choices, hold a
          Web Vitals budget, and review other engineers&apos; components.
        </p>
      </div>

      <div className="detail-actions">{actions}</div>
      <p className="detail-foot">
        Posted {formatPostedAt(job, NOW).toLowerCase()} · Usually replies within a week
      </p>
    </article>
  )
}
