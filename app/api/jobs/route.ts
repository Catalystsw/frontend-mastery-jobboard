import { EMPTY_FILTERS, getJobs } from '@/features/jobs'

/**
 * The same list /jobs shows, as JSON, for anyone who is not a browser. It reads through
 * the same cached function, so the same tag keeps it fresh.
 */
export async function GET() {
  const jobs = await getJobs(EMPTY_FILTERS)
  return Response.json(jobs)
}
