// #placeholder
// #region solution step-4
import type { Metadata } from 'next'
// #endregion
import { notFound } from 'next/navigation'
// #placeholder
// #region solution step-4
import { employerOf } from '@/data/fixtures/employers'
// #endregion
import { ApplyButton, SaveToggle } from '@/features/applications'
// #placeholder import { JobDetail, getJob } from '@/features/jobs'
// #region solution step-4
import { JobDetail, formatSalary, getFeaturedJobs, getJob, jobPostingJsonLd, toScriptJson } from '@/features/jobs'
// #endregion

type Props = PageProps<'/jobs/[id]'>

// #placeholder
// #region solution step-4
// The whole page depends on the id, so a job that was not built with the site has nothing
// to show early. Say so: its first visit waits for the full page, then the page is kept.
export const instant = false

/** Build the featured jobs' pages with the site. Every other job is built on its first visit. */
export async function generateStaticParams() {
  const featured = await getFeaturedJobs()
  return featured.map((job) => ({ id: job.id }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params
  const job = await getJob(id)
  if (!job) return { title: 'Job not found' }

  return {
    title: `${job.title} at ${employerOf(job).name}`,
    description: `${job.location} · ${formatSalary(job.salary)} · ${job.skills.join(', ')}`,
    alternates: { canonical: `/jobs/${job.id}` },
  }
}

// #endregion
export default async function JobPage({ params }: Props) {
  const { id } = await params
  const job = await getJob(id)
  if (!job) notFound()

  return (
    // #placeholder <JobDetail
    // #placeholder   job={job}
    // #placeholder   actions={
    // #placeholder     <>
    // #placeholder       <ApplyButton jobId={job.id} />
    // #placeholder       <SaveToggle jobId={job.id} />
    // #placeholder     </>
    // #placeholder   }
    // #placeholder />
    // #region solution step-4
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: toScriptJson(jobPostingJsonLd(job, employerOf(job))) }}
      />
      <JobDetail
        job={job}
        actions={
          <>
            <ApplyButton jobId={job.id} />
            <SaveToggle jobId={job.id} />
          </>
        }
      />
    </>
    // #endregion
  )
}
