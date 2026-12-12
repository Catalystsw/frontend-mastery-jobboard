import * as z from 'zod'
import { assertNever } from './assert-never'
import type { SalaryRange } from './job'

// An application moves through states, and each state carries only its own data: an
// interview has a date, a rejection may have a reason, an offer has a salary. One exact
// shape per state, told apart by `status`, instead of one object with every field optional.

export const ApplicationSchema = z.never()
export type Application =
  | { status: 'draft'; jobId: string; updatedAt: string }
  | { status: 'submitted'; jobId: string; submittedAt: string; coverLetter: string }
  | { status: 'interview'; jobId: string; submittedAt: string; interviewAt: string }
  | { status: 'rejected'; jobId: string; submittedAt: string; reason: string | null }
  | { status: 'offer'; jobId: string; submittedAt: string; salary: SalaryRange }

/** `'draft' | 'submitted' | 'interview' | 'rejected' | 'offer'`, read off the union's tag. */
export type ApplicationStatus = Application['status']

/** The calendar day of an ISO date-time: `2026-12-14T10:00:00.000Z` → `2026-12-14`. */
const day = (isoDateTime: string) => isoDateTime.slice(0, 10)

/**
 * One line per application, for the applications dashboard. Exhaustive: add a status to
 * the schema and this function stops compiling until it says what that status looks like.
 */
export function describeApplication(application: Application): string {
  throw new Error('Not implemented')
}
