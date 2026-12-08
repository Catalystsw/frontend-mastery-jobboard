import 'server-only'
import { cacheLife, cacheTag } from 'next/cache'
import type { Employer, Job, JobFilters } from '@/domain'
import { findEmployerBySlug, listEmployers } from '@/data/server/employers-server'
import { findFeaturedJobs, findJob, findJobsByEmployer, searchJobs } from '@/data/server/jobs-server'

/**
 * The reads of the jobs feature. Pages and route handlers call these, never the database.
 */

export async function getFeaturedJobs(): Promise<Job[]> {
  return findFeaturedJobs()
}

export async function getJobs(filters: JobFilters): Promise<Job[]> {
  'use cache'
  cacheLife('minutes')
  cacheTag('jobs')
  return searchJobs(filters)
}

export async function getJob(id: string): Promise<Job | null> {
  'use cache'
  cacheLife('days')
  cacheTag(`job-${id}`)
  return findJob(id)
}

export async function getCompanies(): Promise<Employer[]> {
  'use cache'
  cacheTag('companies')
  return listEmployers()
}

export async function getCompany(slug: string): Promise<Employer | null> {
  'use cache'
  cacheTag(`company-${slug}`)
  return findEmployerBySlug(slug)
}

export async function getJobsByEmployer(employerId: string): Promise<Job[]> {
  'use cache'
  cacheTag('jobs')
  return findJobsByEmployer(employerId)
}
