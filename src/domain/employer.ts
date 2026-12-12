import * as z from 'zod'

// #note The company behind a listing.

// #hint 1 The same move as `JobSchema`: one `z.object`, then `export type Employer = z.infer<typeof EmployerSchema>` in place of the interface.
// #hint 2 `logoUrl` is a URL or null. zod has a URL check, so a logo of `'n/a'` fails here instead of as a broken image on the card.
// #hint 3 A head count is a whole number above zero. Chain both checks onto `z.number()`.
// #placeholder export const EmployerSchema = z.never()
// #placeholder export interface Employer {
// #placeholder   id: string
// #placeholder   name: string
// #placeholder   logoUrl: string | null
// #placeholder   location: string
// #placeholder   employeeCount: number
// #placeholder }
// #region solution
export const EmployerSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  logoUrl: z.url().nullable(),
  location: z.string(),
  employeeCount: z.number().int().positive(),
})
export type Employer = z.infer<typeof EmployerSchema>
// #endregion
