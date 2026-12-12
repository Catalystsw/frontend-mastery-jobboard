import * as z from 'zod'

// The company behind a listing.

// TODO 1: The same move as `JobSchema`: one `z.object`, then `export type Employer = z.infer<typeof EmployerSchema>` in place of the interface.
// TODO 2: `logoUrl` is a URL or null. zod has a URL check, so a logo of `'n/a'` fails here instead of as a broken image on the card.
// TODO 3: A head count is a whole number above zero. Chain both checks onto `z.number()`.
export const EmployerSchema = z.never()
export interface Employer {
  id: string
  name: string
  logoUrl: string | null
  location: string
  employeeCount: number
}
