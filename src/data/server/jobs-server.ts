import 'server-only'
import type { Job, JobFilters } from '@/domain'
import { roundTrip, tables } from './db'

export type NewJob = Omit<Job, 'id' | 'postedAt' | 'applicantCount'>

const employerName = (job: Job) =>
  tables.employers.find((employer) => employer.id === job.employerId)?.name ?? ''

const matches = (job: Job, query: string) => {
  const term = query.trim().toLowerCase()
  if (!term) return true
  return (
    job.title.toLowerCase().includes(term) ||
    employerName(job).toLowerCase().includes(term) ||
    job.skills.some((skill) => skill.toLowerCase().includes(term)) ||
    job.location.toLowerCase().includes(term)
  )
}

/** Rough EGP-equivalent monthly figure, so one filter can compare five currencies. */
const monthlyEgpEquivalent = (job: Job) => {
  if (!job.salary) return null
  const monthly = job.salary.period === 'year' ? job.salary.max / 12 : job.salary.max
  return job.salary.currency === 'EGP' ? monthly : monthly * 30
}

export async function searchJobs(filters: JobFilters): Promise<Job[]> {
  await roundTrip()
  return tables.jobs
    .filter((job) => {
      if (!matches(job, filters.query)) return false
      if (filters.workMode.length && !filters.workMode.includes(job.workMode)) return false
      if (filters.seniority.length && !filters.seniority.includes(job.seniority)) return false
      if (filters.minSalary !== null) {
        const normalised = monthlyEgpEquivalent(job)
        if (normalised === null || normalised < filters.minSalary) return false
      }
      return true
    })
    .sort((a, b) => Date.parse(b.postedAt) - Date.parse(a.postedAt))
}

/** The board's picks: the first three rows of the table. */
export async function findFeaturedJobs(): Promise<Job[]> {
  await roundTrip()
  return tables.jobs.slice(0, 3)
}

export async function findJob(id: string): Promise<Job | null> {
  await roundTrip()
  return tables.jobs.find((job) => job.id === id) ?? null
}

export async function findJobsByEmployer(employerId: string): Promise<Job[]> {
  await roundTrip()
  return tables.jobs.filter((job) => job.employerId === employerId)
}

export async function insertJob(input: NewJob): Promise<Job> {
  await roundTrip()
  const id = String(Math.max(...tables.jobs.map((job) => Number(job.id))) + 1)
  const job: Job = { ...input, id, postedAt: new Date().toISOString(), applicantCount: 0 }
  tables.jobs.push(job)
  return job
}

export async function updateJob(id: string, patch: Pick<Job, 'title'>): Promise<void> {
  await roundTrip()
  const job = tables.jobs.find((row) => row.id === id)
  if (job) Object.assign(job, patch)
}
