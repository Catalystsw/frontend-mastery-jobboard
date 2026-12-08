/** Who is logged in. A company account acts for one employer, found by its slug. */
export type User =
  | { id: string; name: string; email: string; role: 'seeker' }
  | { id: string; name: string; email: string; role: 'company'; companySlug: string }

/** What a server action hands back to the form that called it. */
export interface ActionState {
  ok?: string
  error?: string
}
