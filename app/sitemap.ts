import type { MetadataRoute } from 'next'
import { slugOf } from '@/data/fixtures/employers'
import { SITE_URL } from '@/data/site'
import { EMPTY_FILTERS, getCompanies, getJobs } from '@/features/jobs'

/** Every public address, read from the same cached lists the pages use. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [jobs, companies] = await Promise.all([getJobs(EMPTY_FILTERS), getCompanies()])

  return [
    { url: SITE_URL },
    { url: `${SITE_URL}/jobs` },
    ...jobs.map((job) => ({ url: `${SITE_URL}/jobs/${job.id}`, lastModified: job.postedAt })),
    ...companies.map((company) => ({ url: `${SITE_URL}/companies/${slugOf(company)}` })),
  ]
}
