import type { User } from '@/domain'

/** The two demo accounts. Both log in with DEMO_PASSWORD. */
export const USERS: User[] = [
  { id: 'u1', name: 'Sara Adel', email: 'seeker@rasmi.test', role: 'seeker' },
  { id: 'u2', name: 'Rasmi Hiring', email: 'company@rasmi.test', role: 'company', companySlug: 'rasmi' },
]

export const DEMO_PASSWORD = 'rasmi123'
