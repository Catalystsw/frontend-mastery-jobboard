// #placeholder
// #region solution step-2
import { cacheLife } from 'next/cache'
// #endregion
import Link from 'next/link'
import { JobList, getFeaturedJobs } from '@/features/jobs'

export default function HomePage() {
  return (
    <>
      <section className="hero">
        <h1>Frontend roles, at companies that ship.</h1>
        <p>Every listing shows its salary and its stack. No recruiters, no reposts.</p>
        <Link href="/jobs" className="primary-button">Browse all roles</Link>
      </section>

      <h2 className="section-title">Featured roles</h2>
      <FeaturedJobs />
    </>
  )
}

async function FeaturedJobs() {
  // #placeholder
  // #region solution step-2
  'use cache'
  cacheLife('hours')
  // #endregion
  const jobs = await getFeaturedJobs()
  return <JobList jobs={jobs} />
}
