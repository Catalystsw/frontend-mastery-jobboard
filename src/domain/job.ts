import * as z from 'zod'
import { parseAtBoundary } from './boundary'

// The job listing: the shape the whole board is built around.
// Each schema here is written once and does two jobs. At runtime it checks a payload; at
// compile time `z.infer` derives the type from it. Two definitions drift; one cannot.

// TODO 1: Start with the three unions. `z.enum([...])` takes the members as an array, and `z.infer<typeof WorkModeSchema>` gives back exactly the string-literal union the hand-written type spelled out.
export const EmploymentTypeSchema = z.never()
export type EmploymentType = 'full-time' | 'part-time' | 'contract' | 'internship'
export const WorkModeSchema = z.never()
export type WorkMode = 'onsite' | 'hybrid' | 'remote'
export const SeniorityLevelSchema = z.never()
export type SeniorityLevel = 'junior' | 'mid' | 'senior' | 'staff'

// TODO 2: A salary is an object of four fields. The type can only say `min: number` and `max: number`; the schema can also say min is not above max. That is a `.refine` on the whole object, with `path: ['max']` so the error points at the field to fix.
export const SalaryRangeSchema = z.never()
export interface SalaryRange {
  currency: 'EGP' | 'USD' | 'EUR' | 'AED' | 'SAR'
  min: number
  max: number
  period: 'month' | 'year'
}

// TODO 3: `salary` is `SalaryRange | null`: the key is always there, and sometimes empty. That is `.nullable()`. `.optional()` lets the key go missing, which is a different type, and with `exactOptionalPropertyTypes` on, the components that read `job.salary` will say so.
// TODO 4: `postedAt` is a `string` to the type checker, but the schema can insist it is an ISO date-time. The check lives in zod's `z.iso` namespace. `applicantCount` is a whole number, never negative.
// TODO 5: Once `JobSchema` exists, delete the interface and write `export type Job = z.infer<typeof JobSchema>`. The fixtures and every component that imports `Job` keep compiling, because the derived type has the same shape.
export const JobSchema = z.never()
export interface Job {
  id: string
  title: string
  employerId: string
  location: string
  workMode: WorkMode
  employmentType: EmploymentType
  seniority: SeniorityLevel
  salary: SalaryRange | null
  skills: string[]
  postedAt: string // ISO 8601
  applicantCount: number
}

// TODO 6: The filters reuse the unions you already wrote: an array of `WorkModeSchema`, not a second copy of the three strings. Module 6 parses the URL's search params with this schema when the filters move into the URL.
export const JobFiltersSchema = z.never()
export interface JobFilters {
  query: string
  workMode: WorkMode[]
  seniority: SeniorityLevel[]
  minSalary: number | null
}

/**
 * The jobs endpoint's answer, checked once, at the edge. Past this line a `Job` is a `Job`.
 * A payload of the wrong shape throws a `BoundaryError` naming the field, here, instead of
 * turning into `undefined` three components later.
 */
export function parseJobs(input: unknown): Job[] {
  // TODO 7: One line: hand `parseAtBoundary` a schema for an array of jobs, the input, and the name of where the data came from (`'jobs response'`), so the error can say so.
  throw new Error('Not implemented')
}
