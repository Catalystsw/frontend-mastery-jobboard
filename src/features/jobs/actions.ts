'use server'

import { updateTag } from 'next/cache'
import type { ActionState } from '@/domain'
import { findEmployerBySlug, updateEmployer } from '@/data/server/employers-server'
import { findJob, insertJob, updateJob } from '@/data/server/jobs-server'
import { verifySession } from '@/data/session'
import { parseJobInput, parseTitle } from './validation'

/**
 * A server action is a public POST endpoint. So each one does its own checks, in this
 * order: who is asking, are they allowed, is the input valid. Only then does it write.
 */

async function verifyCompany() {
  const user = await verifySession()
  if (user.role !== 'company') throw new Error('Only a company account can do this.')
  const company = await findEmployerBySlug(user.companySlug)
  if (!company) throw new Error('This account has no company.')
  return { user, company }
}

export async function postJob(_previous: ActionState, form: FormData): Promise<ActionState> {
  const { company } = await verifyCompany()

  const input = parseJobInput(form)
  if (!input.ok) return { error: input.error }

  const job = await insertJob({ ...input.data, employerId: company.id })
  updateTag('jobs') // every cached list of jobs is out of date from this moment
  return { ok: `Posted: ${job.title}` }
}

export async function editJob(form: FormData): Promise<void> {
  const { company } = await verifyCompany()

  const id = String(form.get('jobId') ?? '')
  const job = await findJob(id)
  if (!job || job.employerId !== company.id) throw new Error('This job is not yours to edit.')

  const title = parseTitle(form)
  if (!title.ok) throw new Error(title.error)

  await updateJob(id, { title: title.data })
  updateTag(`job-${id}`) // the job's own page
  updateTag('jobs') // and the lists that show its title
}

export async function updateCompanyProfile(form: FormData): Promise<void> {
  const { user, company } = await verifyCompany()

  const location = String(form.get('location') ?? '').trim()
  const employeeCount = Number(form.get('employeeCount'))
  if (!location || !Number.isInteger(employeeCount) || employeeCount < 1) {
    throw new Error('Add a location and a team size.')
  }

  await updateEmployer(company.id, { location, employeeCount })
  updateTag(`company-${user.companySlug}`)
}
