import type { Metadata } from 'next'
// #placeholder
// #region solution step-3
import { Suspense } from 'react'
// #endregion
// #placeholder import { JobFilters, JobList, getJobs, parseFilters } from '@/features/jobs'
// #region solution step-3
import { JobFilters, JobList, JobListSkeleton, getJobs, parseFilters } from '@/features/jobs'
// #endregion

export const metadata: Metadata = {
  title: 'Jobs',
  description: 'Search frontend roles by skill, level, work mode and salary.',
}

// #placeholder export default async function JobsPage({ searchParams }: PageProps<'/jobs'>) {
// #region solution step-3
export default function JobsPage({ searchParams }: PageProps<'/jobs'>) {
  return (
    <>
      <h1 className="page-title">Open roles</h1>
      <Suspense fallback={<JobListSkeleton />}>
        <Results searchParams={searchParams} />
      </Suspense>
    </>
  )
}

// The query string is only known when a request arrives, so this part streams in.
async function Results({ searchParams }: Pick<PageProps<'/jobs'>, 'searchParams'>) {
  // #endregion
  const filters = parseFilters(await searchParams)
  const jobs = await getJobs(filters)

  return (
    // #placeholder <>
    // #placeholder   <h1 className="page-title">Open roles</h1>
    // #placeholder   <div className="jobs-layout">
    // #placeholder     <JobFilters filters={filters} />
    // #placeholder     <JobList jobs={jobs} />
    // #placeholder   </div>
    // #placeholder </>
    // #region solution step-3
    <div className="jobs-layout">
      <JobFilters filters={filters} />
      <JobList jobs={jobs} />
    </div>
    // #endregion
  )
}
