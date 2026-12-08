import { notFound } from 'next/navigation'
import { ApplyButton, SaveToggle } from '@/features/applications'
import { JobDetail, getJob } from '@/features/jobs'

type Props = PageProps<'/jobs/[id]'>

export default async function JobPage({ params }: Props) {
  const { id } = await params
  const job = await getJob(id)
  if (!job) notFound()

  return (
    <JobDetail
      job={job}
      actions={
        <>
          <ApplyButton jobId={job.id} />
          <SaveToggle jobId={job.id} />
        </>
      }
    />
  )
}
