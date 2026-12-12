import * as z from 'zod'
import { assertNever } from './assert-never'
// #placeholder import type { SalaryRange } from './job'
// #region solution
import { SalaryRangeSchema } from './job'
// #endregion

// #note An application moves through states, and each state carries only its own data: an
// #note interview has a date, a rejection may have a reason, an offer has a salary. One exact
// #note shape per state, told apart by `status`, instead of one object with every field optional.

// #hint 1 Every state has a `jobId`, and every state after `draft` has a `submittedAt`. Write those once as object schemas and `.extend()` them per state, so the shared fields are not typed out five times.
// #hint 2 `z.discriminatedUnion('status', [...])` takes one object schema per state, each with `status: z.literal(...)`. zod reads the tag first and checks only that state's fields, so a bad interview fails with "interviewAt is missing", not "matched none of five shapes".
// #hint 3 Derive `Application` from the schema and delete the hand-written union. `ApplicationStatus` below is built from `Application`, so it follows on its own.
// #placeholder export const ApplicationSchema = z.never()
// #placeholder export type Application =
// #placeholder   | { status: 'draft'; jobId: string; updatedAt: string }
// #placeholder   | { status: 'submitted'; jobId: string; submittedAt: string; coverLetter: string }
// #placeholder   | { status: 'interview'; jobId: string; submittedAt: string; interviewAt: string }
// #placeholder   | { status: 'rejected'; jobId: string; submittedAt: string; reason: string | null }
// #placeholder   | { status: 'offer'; jobId: string; submittedAt: string; salary: SalaryRange }
// #region solution
const Started = z.object({ jobId: z.string().min(1) })
const Sent = Started.extend({ submittedAt: z.iso.datetime() })

export const ApplicationSchema = z.discriminatedUnion('status', [
  Started.extend({ status: z.literal('draft'), updatedAt: z.iso.datetime() }),
  Sent.extend({ status: z.literal('submitted'), coverLetter: z.string() }),
  Sent.extend({ status: z.literal('interview'), interviewAt: z.iso.datetime() }),
  Sent.extend({ status: z.literal('rejected'), reason: z.string().nullable() }),
  Sent.extend({ status: z.literal('offer'), salary: SalaryRangeSchema }),
])
export type Application = z.infer<typeof ApplicationSchema>
// #endregion

/** `'draft' | 'submitted' | 'interview' | 'rejected' | 'offer'`, read off the union's tag. */
export type ApplicationStatus = Application['status']

/** The calendar day of an ISO date-time: `2026-12-14T10:00:00.000Z` → `2026-12-14`. */
const day = (isoDateTime: string) => isoDateTime.slice(0, 10)

/**
 * One line per application, for the applications dashboard. Exhaustive: add a status to
 * the schema and this function stops compiling until it says what that status looks like.
 */
export function describeApplication(application: Application): string {
  // #hint 4 Switch on `application.status`. Inside each case TypeScript has narrowed `application` to that one state, so `application.interviewAt` exists in the interview case and nowhere else. The test file has the exact sentence for each status.
  // #hint 5 End with `default: return assertNever(application)`. With every case handled, what reaches it is `never`; add a status later and this is the line where the build fails.
  // #region solution
  switch (application.status) {
    case 'draft':
      return `Draft, last edited ${day(application.updatedAt)}`
    case 'submitted':
      return `Submitted ${day(application.submittedAt)}`
    case 'interview':
      return `Interview on ${day(application.interviewAt)}`
    case 'rejected':
      return application.reason ? `Not selected: ${application.reason}` : 'Not selected'
    case 'offer': {
      const { min, max, currency, period } = application.salary
      return `Offer: ${min}–${max} ${currency} a ${period}`
    }
    default:
      return assertNever(application)
  }
  // #endregion
}
