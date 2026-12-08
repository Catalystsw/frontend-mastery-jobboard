'use server'

// #placeholder import { revalidatePath } from 'next/cache'
// #region solution step-8
import { updateTag } from 'next/cache'
// #endregion
import type { ActionState } from '@/domain'
import { deleteApplication, insertApplication, toggleSaved } from '@/data/server/applications-server'
import { findJob } from '@/data/server/jobs-server'
import { verifySession } from '@/data/session'

/** The same order in every action: who is asking, is the input valid, then the write. */

async function verifySeeker() {
  const user = await verifySession()
  if (user.role !== 'seeker') throw new Error('Only a job seeker can do this.')
  return user
}

/** The id arrives from a form field, so it is checked against the database, not trusted. */
async function existingJobId(form: FormData): Promise<string | null> {
  const job = await findJob(String(form.get('jobId') ?? ''))
  return job ? job.id : null
}

export async function apply(_previous: ActionState, form: FormData): Promise<ActionState> {
  const user = await verifySession()
  if (user.role !== 'seeker') return { error: 'Log in as a job seeker to apply.' }

  const jobId = await existingJobId(form)
  if (!jobId) return { error: 'This job no longer exists.' }

  const isNew = await insertApplication(user.id, jobId)
  if (!isNew) return { error: 'You have already applied to this job.' }

  // #placeholder revalidatePath('/dashboard')
  // #region solution step-8
  updateTag(`user-${user.id}`) // the dashboard's lists
  updateTag(`job-${jobId}`) // the applicant count on the job's page
  // #endregion
  return { ok: 'Application sent' }
}

export async function withdraw(form: FormData): Promise<void> {
  const user = await verifySeeker()
  const jobId = await existingJobId(form)
  if (!jobId) throw new Error('This job no longer exists.')

  await deleteApplication(user.id, jobId)
  // #placeholder revalidatePath('/dashboard')
  // #region solution step-8
  updateTag(`user-${user.id}`)
  updateTag(`job-${jobId}`)
  // #endregion
}

/** Saves the job, or removes it if it was already saved. */
export async function saveJob(_previous: ActionState, form: FormData): Promise<ActionState> {
  const user = await verifySession()
  if (user.role !== 'seeker') return { error: 'Log in as a job seeker to save jobs.' }

  const jobId = await existingJobId(form)
  if (!jobId) return { error: 'This job no longer exists.' }

  const isSaved = await toggleSaved(user.id, jobId)
  // #placeholder revalidatePath('/dashboard')
  // #region solution step-8
  updateTag(`user-${user.id}`)
  // #endregion
  return { ok: isSaved ? 'Saved' : 'Removed' }
}
