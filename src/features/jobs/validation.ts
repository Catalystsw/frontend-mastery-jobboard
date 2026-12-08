import type { Job } from '@/domain'
import { SENIORITIES, WORK_MODES } from './filters'

type JobInput = Omit<Job, 'id' | 'employerId' | 'postedAt' | 'applicantCount'>
type Result<T> = { ok: true; data: T } | { ok: false; error: string }

const text = (form: FormData, name: string) => String(form.get(name) ?? '').trim()

export function parseTitle(form: FormData): Result<string> {
  const title = text(form, 'title')
  if (title.length < 5 || title.length > 80) {
    return { ok: false, error: 'The title needs 5 to 80 characters.' }
  }
  return { ok: true, data: title }
}

/**
 * A form is user input, and a server action is a public endpoint: anyone can post to it
 * with any fields. Nothing reaches the database before it passes through here.
 */
export function parseJobInput(form: FormData): Result<JobInput> {
  const title = parseTitle(form)
  if (!title.ok) return title

  const location = text(form, 'location')
  if (!location) return { ok: false, error: 'Add a location.' }

  const workMode = WORK_MODES.find((mode) => mode === text(form, 'workMode'))
  const seniority = SENIORITIES.find((level) => level === text(form, 'seniority'))
  if (!workMode || !seniority) return { ok: false, error: 'Pick a work mode and a level.' }

  const min = Number(text(form, 'salaryMin'))
  const max = Number(text(form, 'salaryMax'))
  if (!Number.isInteger(min) || !Number.isInteger(max) || min <= 0 || max < min) {
    return { ok: false, error: 'The salary needs two whole numbers, the lower one first.' }
  }

  const skills = text(form, 'skills').split(',').map((skill) => skill.trim()).filter(Boolean)
  if (skills.length === 0 || skills.length > 6) {
    return { ok: false, error: 'List one to six skills, separated by commas.' }
  }

  return {
    ok: true,
    data: {
      title: title.data,
      location,
      workMode,
      seniority,
      employmentType: 'full-time',
      salary: { currency: 'EGP', min, max, period: 'month' },
      skills,
    },
  }
}
