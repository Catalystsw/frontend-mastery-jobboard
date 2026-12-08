import 'server-only'
import type { Application, Job } from '@/domain'
import { roundTrip, tables } from './db'

export interface ApplicationWithJob {
  application: Application
  job: Job
}

const jobOf = (jobId: string) => tables.jobs.find((job) => job.id === jobId)

export async function listApplications(userId: string): Promise<ApplicationWithJob[]> {
  await roundTrip()
  return tables.applications
    .filter((row) => row.userId === userId)
    .flatMap(({ application }) => {
      const job = jobOf(application.jobId)
      return job ? [{ application, job }] : []
    })
}

/** False when the user has already applied to this job. */
export async function insertApplication(userId: string, jobId: string): Promise<boolean> {
  await roundTrip()
  const exists = tables.applications.some(
    (row) => row.userId === userId && row.application.jobId === jobId,
  )
  if (exists) return false
  const application: Application = {
    status: 'submitted',
    jobId,
    submittedAt: new Date().toISOString(),
    coverLetter: '',
  }
  tables.applications.push({ userId, application })
  const job = jobOf(jobId)
  if (job) job.applicantCount += 1
  return true
}

export async function deleteApplication(userId: string, jobId: string): Promise<void> {
  await roundTrip()
  const index = tables.applications.findIndex(
    (row) => row.userId === userId && row.application.jobId === jobId,
  )
  if (index === -1) return
  tables.applications.splice(index, 1)
  const job = jobOf(jobId)
  if (job) job.applicantCount -= 1
}

export async function listSavedJobs(userId: string): Promise<Job[]> {
  await roundTrip()
  return tables.saved
    .filter((row) => row.userId === userId)
    .flatMap((row) => jobOf(row.jobId) ?? [])
}

/** Saves the job, or removes it if it was saved. Returns the new state. */
export async function toggleSaved(userId: string, jobId: string): Promise<boolean> {
  await roundTrip()
  const index = tables.saved.findIndex((row) => row.userId === userId && row.jobId === jobId)
  if (index === -1) {
    tables.saved.push({ userId, jobId })
    return true
  }
  tables.saved.splice(index, 1)
  return false
}
