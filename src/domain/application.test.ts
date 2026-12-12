import { describe, expect, expectTypeOf, it } from 'vitest'
import type * as z from 'zod'
import {
  ApplicationSchema,
  describeApplication,
  type Application,
  type ApplicationStatus,
} from './application'
import { assertNever } from './assert-never'

/**
 * One application in every status. The type is a mapped type over the statuses, so this
 * object must have exactly one entry per status: add a status to the schema and this file
 * stops compiling until it has an example of the new one.
 */
const SAMPLES: { [S in ApplicationStatus]: Extract<Application, { status: S }> } = {
  draft: { status: 'draft', jobId: 'j1', updatedAt: '2026-12-01T09:30:00.000Z' },
  submitted: {
    status: 'submitted',
    jobId: 'j1',
    submittedAt: '2026-12-02T10:00:00.000Z',
    coverLetter: 'I have shipped two design systems.',
  },
  interview: {
    status: 'interview',
    jobId: 'j1',
    submittedAt: '2026-12-02T10:00:00.000Z',
    interviewAt: '2026-12-14T11:00:00.000Z',
  },
  rejected: {
    status: 'rejected',
    jobId: 'j1',
    submittedAt: '2026-12-02T10:00:00.000Z',
    reason: 'The role was filled internally',
  },
  offer: {
    status: 'offer',
    jobId: 'j1',
    submittedAt: '2026-12-02T10:00:00.000Z',
    salary: { currency: 'EGP', min: 65000, max: 90000, period: 'month' },
  },
}

const issuePaths = (result: { success: boolean; error?: z.ZodError }) =>
  result.error?.issues.map((issue) => issue.path) ?? []

describe('ApplicationSchema', () => {
  it('accepts an application in every status, and is where Application comes from', () => {
    expectTypeOf<Application>().toEqualTypeOf<z.infer<typeof ApplicationSchema>>()
    expectTypeOf<ApplicationStatus>().toEqualTypeOf<
      'draft' | 'submitted' | 'interview' | 'rejected' | 'offer'
    >()

    for (const sample of Object.values(SAMPLES)) {
      expect(ApplicationSchema.parse(sample)).toEqual(sample)
    }
  })

  it('rejects a status it does not know, at status', () => {
    const result = ApplicationSchema.safeParse({ ...SAMPLES.submitted, status: 'archived' })

    expect(issuePaths(result)).toEqual([['status']])
  })

  it('checks only the fields of the state the tag names: an interview needs its date', () => {
    const { interview } = SAMPLES
    const result = ApplicationSchema.safeParse({
      status: interview.status,
      jobId: interview.jobId,
      submittedAt: interview.submittedAt,
    })

    expect(issuePaths(result)).toEqual([['interviewAt']])
  })

  it('keeps each state to its own data: a rejection may have no reason, an offer must have a salary', () => {
    expect(ApplicationSchema.safeParse({ ...SAMPLES.rejected, reason: null }).success).toBe(true)

    const result = ApplicationSchema.safeParse({ ...SAMPLES.offer, salary: null })
    expect(issuePaths(result)).toEqual([['salary']])
  })
})

describe('describeApplication', () => {
  it('describes every status, reading the data only that status has', () => {
    const lines = Object.fromEntries(
      Object.values(SAMPLES).map((sample) => [sample.status, describeApplication(sample)]),
    )

    expect(lines).toEqual({
      draft: 'Draft, last edited 2026-12-01',
      submitted: 'Submitted 2026-12-02',
      interview: 'Interview on 2026-12-14',
      rejected: 'Not selected: The role was filled internally',
      offer: 'Offer: 65000–90000 EGP a month',
    })
  })

  it('says only "Not selected" when a rejection has no reason', () => {
    expect(describeApplication({ ...SAMPLES.rejected, reason: null })).toBe('Not selected')
  })

  it('throws, naming the value, when data that skipped the schema reaches the switch', () => {
    const smuggled = { status: 'archived', jobId: 'j1' } as unknown as Application

    expect(() => describeApplication(smuggled)).toThrow(/archived/)
  })
})

describe('assertNever', () => {
  it('takes only never, and throws with the value in the message if one turns up anyway', () => {
    // `never` is why a switch that forgot a case does not compile: the forgotten state is
    // what reaches the default, and no real value is assignable to `never`.
    type IsNever<T> = [T] extends [never] ? true : false
    expectTypeOf<IsNever<Parameters<typeof assertNever>[0]>>().toEqualTypeOf<true>()

    expect(() => assertNever({ status: 'withdrawn' } as never)).toThrow(/withdrawn/)
  })
})
