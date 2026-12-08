import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { employerOf } from '@/data/fixtures/employers'
import { ApplyButton, SaveToggle } from '@/features/applications'
import { JobDetail, formatSalary, getFeaturedJobs, getJob, jobPostingJsonLd, toScriptJson } from '@/features/jobs'

type Props = PageProps<'/jobs/[id]'>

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

export default async function JobPage({ params }: Props) {
  const { id } = await params
  const job = await getJob(id)
  if (!job) notFound()

  return (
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
  )
}
