import * as z from 'zod'
import { assertNever } from './assert-never'
import type { SalaryRange } from './job'

// An application moves through states, and each state carries only its own data: an
// interview has a date, a rejection may have a reason, an offer has a salary. One exact
// shape per state, told apart by `status`, instead of one object with every field optional.

// TODO 1: Every state has a `jobId`, and every state after `draft` has a `submittedAt`. Write those once as object schemas and `.extend()` them per state, so the shared fields are not typed out five times.
// TODO 2: `z.discriminatedUnion('status', [...])` takes one object schema per state, each with `status: z.literal(...)`. zod reads the tag first and checks only that state's fields, so a bad interview fails with "interviewAt is missing", not "matched none of five shapes".
// TODO 3: Derive `Application` from the schema and delete the hand-written union. `ApplicationStatus` below is built from `Application`, so it follows on its own.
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
  // TODO 4: Switch on `application.status`. Inside each case TypeScript has narrowed `application` to that one state, so `application.interviewAt` exists in the interview case and nowhere else. The test file has the exact sentence for each status.
  // TODO 5: End with `default: return assertNever(application)`. With every case handled, what reaches it is `never`; add a status later and this is the line where the build fails.
  throw new Error('Not implemented')
}
