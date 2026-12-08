import type { Metadata } from 'next'
import { JobFilters, JobList, getJobs, parseFilters } from '@/features/jobs'

export const metadata: Metadata = {
  title: 'Jobs',
  description: 'Search frontend roles by skill, level, work mode and salary.',
}

export default async function JobsPage({ searchParams }: PageProps<'/jobs'>) {
  const filters = parseFilters(await searchParams)
  const jobs = await getJobs(filters)

  return (
    <>
      <h1 className="page-title">Open roles</h1>
      <div className="jobs-layout">
        <JobFilters filters={filters} />
        <JobList jobs={jobs} />
      </div>
    </>
  )
}
