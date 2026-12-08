import 'server-only'
import { cacheTag } from 'next/cache'
import type { Job } from '@/domain'
import {
  listApplications,
  listSavedJobs,
  type ApplicationWithJob,
} from '@/data/server/applications-server'
import { verifySession } from '@/data/session'

/**
 * A user's own lists. The exported reads find out who is asking, then pass only the id on.
 * The functions that take an id stay private, so nobody can ask for another user's list.
 */

export async function getMyApplications(): Promise<ApplicationWithJob[]> {
  const user = await verifySession()
  return applicationsOf(user.id)
}

export async function getMySavedJobs(): Promise<Job[]> {
  const user = await verifySession()
  return savedJobsOf(user.id)
}

async function applicationsOf(userId: string) {
  'use cache'
  cacheTag(`user-${userId}`)
  return listApplications(userId)
}

async function savedJobsOf(userId: string) {
  'use cache'
  cacheTag(`user-${userId}`)
  return listSavedJobs(userId)
}
