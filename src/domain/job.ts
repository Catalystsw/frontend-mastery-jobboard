import * as z from 'zod'
import { parseAtBoundary } from './boundary'

// #note The job listing: the shape the whole board is built around.
// #note Each schema here is written once and does two jobs. At runtime it checks a payload; at
// #note compile time `z.infer` derives the type from it. Two definitions drift; one cannot.

// #hint 1 Start with the three unions. `z.enum([...])` takes the members as an array, and `z.infer<typeof WorkModeSchema>` gives back exactly the string-literal union the hand-written type spelled out.
// #placeholder export const EmploymentTypeSchema = z.never()
// #placeholder export type EmploymentType = 'full-time' | 'part-time' | 'contract' | 'internship'
// #placeholder export const WorkModeSchema = z.never()
// #placeholder export type WorkMode = 'onsite' | 'hybrid' | 'remote'
// #placeholder export const SeniorityLevelSchema = z.never()
// #placeholder export type SeniorityLevel = 'junior' | 'mid' | 'senior' | 'staff'
// #region solution
export const EmploymentTypeSchema = z.enum(['full-time', 'part-time', 'contract', 'internship'])
export type EmploymentType = z.infer<typeof EmploymentTypeSchema>

export const WorkModeSchema = z.enum(['onsite', 'hybrid', 'remote'])
export type WorkMode = z.infer<typeof WorkModeSchema>

export const SeniorityLevelSchema = z.enum(['junior', 'mid', 'senior', 'staff'])
export type SeniorityLevel = z.infer<typeof SeniorityLevelSchema>
// #endregion

// #hint 2 A salary is an object of four fields. The type can only say `min: number` and `max: number`; the schema can also say min is not above max. That is a `.refine` on the whole object, with `path: ['max']` so the error points at the field to fix.
// #placeholder export const SalaryRangeSchema = z.never()
// #placeholder export interface SalaryRange {
// #placeholder   currency: 'EGP' | 'USD' | 'EUR' | 'AED' | 'SAR'
// #placeholder   min: number
// #placeholder   max: number
// #placeholder   period: 'month' | 'year'
// #placeholder }
// #region solution
export const SalaryRangeSchema = z
  .object({
    currency: z.enum(['EGP', 'USD', 'EUR', 'AED', 'SAR']),
    min: z.number().nonnegative(),
    max: z.number().nonnegative(),
    period: z.enum(['month', 'year']),
  })
  .refine((salary) => salary.min <= salary.max, { error: 'min is above max', path: ['max'] })
export type SalaryRange = z.infer<typeof SalaryRangeSchema>
// #endregion

// #hint 3 `salary` is `SalaryRange | null`: the key is always there, and sometimes empty. That is `.nullable()`. `.optional()` lets the key go missing, which is a different type, and with `exactOptionalPropertyTypes` on, the components that read `job.salary` will say so.
// #hint 4 `postedAt` is a `string` to the type checker, but the schema can insist it is an ISO date-time. The check lives in zod's `z.iso` namespace. `applicantCount` is a whole number, never negative.
// #hint 5 Once `JobSchema` exists, delete the interface and write `export type Job = z.infer<typeof JobSchema>`. The fixtures and every component that imports `Job` keep compiling, because the derived type has the same shape.
// #placeholder export const JobSchema = z.never()
// #placeholder export interface Job {
// #placeholder   id: string
// #placeholder   title: string
// #placeholder   employerId: string
// #placeholder   location: string
// #placeholder   workMode: WorkMode
// #placeholder   employmentType: EmploymentType
// #placeholder   seniority: SeniorityLevel
// #placeholder   salary: SalaryRange | null
// #placeholder   skills: string[]
// #placeholder   postedAt: string // ISO 8601
// #placeholder   applicantCount: number
// #placeholder }
// #region solution
export const JobSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  employerId: z.string().min(1),
  location: z.string(),
  workMode: WorkModeSchema,
  employmentType: EmploymentTypeSchema,
  seniority: SeniorityLevelSchema,
  salary: SalaryRangeSchema.nullable(),
  skills: z.array(z.string()),
  postedAt: z.iso.datetime(),
  applicantCount: z.number().int().nonnegative(),
})
export type Job = z.infer<typeof JobSchema>
// #endregion

// #hint 6 The filters reuse the unions you already wrote: an array of `WorkModeSchema`, not a second copy of the three strings. Module 6 parses the URL's search params with this schema when the filters move into the URL.
// #placeholder export const JobFiltersSchema = z.never()
// #placeholder export interface JobFilters {
// #placeholder   query: string
// #placeholder   workMode: WorkMode[]
// #placeholder   seniority: SeniorityLevel[]
// #placeholder   minSalary: number | null
// #placeholder }
// #region solution
export const JobFiltersSchema = z.object({
  query: z.string(),
  workMode: z.array(WorkModeSchema),
  seniority: z.array(SeniorityLevelSchema),
  minSalary: z.number().nonnegative().nullable(),
})
export type JobFilters = z.infer<typeof JobFiltersSchema>
// #endregion

/**
 * The jobs endpoint's answer, checked once, at the edge. Past this line a `Job` is a `Job`.
 * A payload of the wrong shape throws a `BoundaryError` naming the field, here, instead of
 * turning into `undefined` three components later.
 */
export function parseJobs(input: unknown): Job[] {
  // #hint 7 One line: hand `parseAtBoundary` a schema for an array of jobs, the input, and the name of where the data came from (`'jobs response'`), so the error can say so.
  // #region solution
  return parseAtBoundary(z.array(JobSchema), input, 'jobs response')
  // #endregion
}
