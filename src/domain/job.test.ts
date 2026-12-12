import { describe, expect, expectTypeOf, it } from 'vitest'
import type * as z from 'zod'
import { JOBS } from '@/data/fixtures/jobs'
import { EMPLOYERS } from '@/data/fixtures/employers'
import { BoundaryError } from './boundary'
import { EmployerSchema, type Employer } from './employer'
import {
  JobFiltersSchema,
  JobSchema,
  parseJobs,
  type Job,
  type JobFilters,
  type SalaryRange,
  type SeniorityLevel,
  type WorkMode,
} from './job'

// A payload as it arrives off the network: plain JSON, nothing TypeScript can vouch for.
const wire = (value: unknown): unknown => JSON.parse(JSON.stringify(value))
const job = JOBS[0]!

/** The paths of every issue a failed parse reports, e.g. `[['workMode']]`. */
const issuePaths = (result: { success: boolean; error?: z.ZodError }) =>
  result.error?.issues.map((issue) => issue.path) ?? []

describe('JobSchema', () => {
  it('accepts every job in the fixtures, unchanged', () => {
    for (const fixture of JOBS) {
      expect(JobSchema.parse(wire(fixture))).toEqual(fixture)
    }
  })

  it('is where Job comes from: the type is derived from the schema, not written twice', () => {
    expectTypeOf<Job>().toEqualTypeOf<z.infer<typeof JobSchema>>()
    expectTypeOf<Job>().toEqualTypeOf<{
      id: string
      title: string
      employerId: string
      location: string
      workMode: WorkMode
      employmentType: 'full-time' | 'part-time' | 'contract' | 'internship'
      seniority: SeniorityLevel
      salary: SalaryRange | null
      skills: string[]
      postedAt: string
      applicantCount: number
    }>()
    expectTypeOf<WorkMode>().toEqualTypeOf<'onsite' | 'hybrid' | 'remote'>()

    const parsed = JobSchema.parse(wire(job))
    expectTypeOf(parsed).toEqualTypeOf<Job>()
    expect(parsed.id).toBe(job.id)
  })

  it('treats salary as nullable, not optional: null passes, a missing key does not', () => {
    expectTypeOf<Job['salary']>().toEqualTypeOf<SalaryRange | null>()

    expect(JobSchema.safeParse({ ...job, salary: null }).success).toBe(true)

    const withoutSalary: Record<string, unknown> = { ...job }
    delete withoutSalary.salary
    expect(issuePaths(JobSchema.safeParse(withoutSalary))).toEqual([['salary']])
  })

  it('rejects a work mode outside the union, and says which field', () => {
    const result = JobSchema.safeParse({ ...job, workMode: 'yes' })

    expect(result.success).toBe(false)
    expect(issuePaths(result)).toEqual([['workMode']])
  })

  it('checks what the type cannot: postedAt must be an ISO date-time, not just any string', () => {
    const result = JobSchema.safeParse({ ...job, postedAt: 'last Tuesday' })

    expect(issuePaths(result)).toEqual([['postedAt']])
  })

  it('rejects a salary whose min is above its max, pointing at salary.max', () => {
    const result = JobSchema.safeParse({
      ...job,
      salary: { currency: 'EGP', min: 90000, max: 65000, period: 'month' },
    })

    expect(issuePaths(result)).toEqual([['salary', 'max']])
  })

  it('rejects a count that is not a whole number', () => {
    const result = JobSchema.safeParse({ ...job, applicantCount: 3.5 })

    expect(issuePaths(result)).toEqual([['applicantCount']])
  })

  it('drops keys it does not know, so nothing unchecked rides along', () => {
    const parsed = JobSchema.parse({ ...job, promoted: true })

    expect(parsed).toEqual(job)
    expect(parsed).not.toHaveProperty('promoted')
  })
})

describe('EmployerSchema', () => {
  it('accepts every employer in the fixtures, and is where Employer comes from', () => {
    expectTypeOf<Employer>().toEqualTypeOf<z.infer<typeof EmployerSchema>>()
    expectTypeOf<Employer['logoUrl']>().toEqualTypeOf<string | null>()

    for (const employer of EMPLOYERS) {
      expect(EmployerSchema.parse(wire(employer))).toEqual(employer)
    }
  })

  it('rejects a logo that is not a URL, and a head count that is not a positive whole number', () => {
    const result = EmployerSchema.safeParse({ ...EMPLOYERS[0], logoUrl: 'n/a', employeeCount: 0 })

    expect(issuePaths(result)).toEqual([['logoUrl'], ['employeeCount']])
  })
})

describe('JobFiltersSchema', () => {
  const empty: JobFilters = { query: '', workMode: [], seniority: [], minSalary: null }

  it('accepts the empty filters, and is where JobFilters comes from', () => {
    expectTypeOf<JobFilters>().toEqualTypeOf<z.infer<typeof JobFiltersSchema>>()
    expectTypeOf<JobFilters['workMode']>().toEqualTypeOf<WorkMode[]>()

    expect(JobFiltersSchema.parse(empty)).toEqual(empty)
  })

  it('rejects an unknown seniority, naming its index in the array', () => {
    const result = JobFiltersSchema.safeParse({ ...empty, seniority: ['senior', 'wizard'] })

    expect(issuePaths(result)).toEqual([['seniority', 1]])
  })
})

describe('parseJobs', () => {
  it('turns an unknown payload into Job[]', () => {
    const jobs = parseJobs(wire(JOBS))

    expectTypeOf(jobs).toEqualTypeOf<Job[]>()
    expect(jobs).toEqual(JOBS)
  })

  it('throws a BoundaryError naming the index and the field of the bad job', () => {
    const payload = wire(JOBS.slice(0, 3)) as Record<string, unknown>[]
    payload[2]!.workMode = 'yes'

    let caught: unknown
    try {
      parseJobs(payload)
    } catch (error) {
      caught = error
    }

    expect(caught).toBeInstanceOf(BoundaryError)
    const error = caught as BoundaryError
    expect(error.source).toBe('jobs response')
    expect(error.issues.map((issue) => issue.path)).toEqual(['[2].workMode'])
    expect(error.message).toContain('[2].workMode')
  })
})
