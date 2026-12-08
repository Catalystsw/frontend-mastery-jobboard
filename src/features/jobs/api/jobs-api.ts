import 'server-only'
// #placeholder
// #region solution step-3
import { cacheLife, cacheTag } from 'next/cache'
// #endregion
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
  // #placeholder
  // #region solution step-3
  'use cache'
  cacheLife('minutes')
  cacheTag('jobs')
  // #endregion
  return searchJobs(filters)
}

export async function getJob(id: string): Promise<Job | null> {
  // #placeholder
  // #region solution step-4
  'use cache'
  cacheLife('days')
  cacheTag(`job-${id}`)
  // #endregion
  return findJob(id)
}

export async function getCompanies(): Promise<Employer[]> {
  // #placeholder
  // #region solution step-5
  'use cache'
  cacheTag('companies')
  // #endregion
  return listEmployers()
}

export async function getCompany(slug: string): Promise<Employer | null> {
  // #placeholder
  // #region solution step-5
  'use cache'
  cacheTag(`company-${slug}`)
  // #endregion
  return findEmployerBySlug(slug)
}

export async function getJobsByEmployer(employerId: string): Promise<Job[]> {
  // #placeholder
  // #region solution step-5
  'use cache'
  cacheTag('jobs')
  // #endregion
  return findJobsByEmployer(employerId)
}
