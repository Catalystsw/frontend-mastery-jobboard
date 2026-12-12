import * as z from 'zod'

// The company behind a listing.

export const EmployerSchema = z.never()
export interface Employer {
  id: string
  name: string
  logoUrl: string | null
  location: string
  employeeCount: number
}
