import * as z from 'zod'
import { parseAtBoundary } from './boundary'

// The job listing: the shape the whole board is built around.
// Each schema here is written once and does two jobs. At runtime it checks a payload; at
// compile time `z.infer` derives the type from it. Two definitions drift; one cannot.

export const EmploymentTypeSchema = z.never()
export type EmploymentType = 'full-time' | 'part-time' | 'contract' | 'internship'
export const WorkModeSchema = z.never()
export type WorkMode = 'onsite' | 'hybrid' | 'remote'
export const SeniorityLevelSchema = z.never()
export type SeniorityLevel = 'junior' | 'mid' | 'senior' | 'staff'

export const SalaryRangeSchema = z.never()
export interface SalaryRange {
  currency: 'EGP' | 'USD' | 'EUR' | 'AED' | 'SAR'
  min: number
  max: number
  period: 'month' | 'year'
}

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
  throw new Error('Not implemented')
}
