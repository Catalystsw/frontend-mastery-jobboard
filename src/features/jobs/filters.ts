import type { JobFilters, SeniorityLevel, WorkMode } from '@/domain'

export const WORK_MODES: WorkMode[] = ['remote', 'hybrid', 'onsite']
export const SENIORITIES: SeniorityLevel[] = ['junior', 'mid', 'senior', 'staff']

export const EMPTY_FILTERS: JobFilters = { query: '', workMode: [], seniority: [], minSalary: null }

type SearchParams = Record<string, string | string[] | undefined>

const list = (value: string | string[] | undefined): string[] =>
  value === undefined ? [] : Array.isArray(value) ? value : [value]

/**
 * The query string is user input: anyone can type ?mode=anything into the address bar.
 * Keep the values we know and drop the rest.
 */
export function parseFilters(params: SearchParams): JobFilters {
  const minSalary = Number(list(params.min)[0])
  return {
    query: (list(params.q)[0] ?? '').trim().slice(0, 80),
    workMode: WORK_MODES.filter((mode) => list(params.mode).includes(mode)),
    seniority: SENIORITIES.filter((level) => list(params.level).includes(level)),
    minSalary: Number.isFinite(minSalary) && minSalary > 0 ? minSalary : null,
  }
}
