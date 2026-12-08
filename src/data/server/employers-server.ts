import 'server-only'
import type { Employer } from '@/domain'
import { slugOf } from '@/data/fixtures/employers'
import { roundTrip, tables } from './db'

export async function listEmployers(): Promise<Employer[]> {
  await roundTrip()
  return tables.employers
}

export async function findEmployerBySlug(slug: string): Promise<Employer | null> {
  await roundTrip()
  return tables.employers.find((employer) => slugOf(employer) === slug) ?? null
}

export async function updateEmployer(
  id: string,
  patch: Pick<Employer, 'location' | 'employeeCount'>,
): Promise<void> {
  await roundTrip()
  const employer = tables.employers.find((row) => row.id === id)
  if (employer) Object.assign(employer, patch)
}
