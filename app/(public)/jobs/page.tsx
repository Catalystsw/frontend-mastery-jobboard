import type { Metadata } from 'next'
import { Suspense } from 'react'
import { JobFilters, JobList, JobListSkeleton, getJobs, parseFilters } from '@/features/jobs'

export const metadata: Metadata = {
  title: 'Jobs',
  description: 'Search frontend roles by skill, level, work mode and salary.',
}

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
  const filters = parseFilters(await searchParams)
  const jobs = await getJobs(filters)

  return (
    <div className="jobs-layout">
      <JobFilters filters={filters} />
      <JobList jobs={jobs} />
    </div>
  )
}
