import { parseJobs, type Job, type JobFilters } from '@/domain'
import { searchJobs } from '@/data/server/jobs-server'

/**
 * The client side of the jobs endpoint. Becomes a real fetch + TanStack Query in module 6.
 *
 * The answer is treated as what it will be then: JSON off the network, `unknown` until
 * `parseJobs` has checked it. That line is the boundary (module 4); past it, a Job is a Job.
 */
export const fetchJobs = async (filters: JobFilters, signal?: AbortSignal): Promise<Job[]> => {
  const body: unknown = await searchJobs(filters, signal)
  return parseJobs(body)
}
