/**
 * The job board domain — the shared language of the product.
 *
 * Each shape is a zod schema with its type derived from it: written once, checked at runtime
 * where data comes in, and a plain TypeScript type everywhere behind that line. The layer
 * depends on zod and on nothing else in src, so every layer above may import from here.
 * Module 4 owns this folder.
 */
export {
  EmploymentTypeSchema,
  WorkModeSchema,
  SeniorityLevelSchema,
  SalaryRangeSchema,
  JobSchema,
  JobFiltersSchema,
  parseJobs,
} from './job'
export type {
  EmploymentType,
  WorkMode,
  SeniorityLevel,
  SalaryRange,
  Job,
  JobFilters,
} from './job'
export { EmployerSchema } from './employer'
export type { Employer } from './employer'
export { ApplicationSchema, describeApplication } from './application'
export type { Application, ApplicationStatus } from './application'
export { matchRequest } from './request-state'
export type { RequestState, RequestHandlers } from './request-state'
export { assertNever } from './assert-never'
export { BoundaryError, formatPath, parseAtBoundary } from './boundary'
export type { BoundaryIssue } from './boundary'
