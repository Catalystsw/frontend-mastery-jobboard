import type * as z from 'zod'

// The boundary: the one line where data from outside the app (a response, JSON.parse,
// localStorage, a URL) is checked against a schema. `res.json()` is typed `any`, so a
// `Promise<Job[]>` on a fetch is a promise nobody verified. This is what verifies it.

/** One thing wrong with a payload, and where. */
export interface BoundaryIssue {
  /** The field, written the way you would reach it in code: `salary.min`, `[3].workMode`. Empty for the payload itself. */
  path: string
  message: string
}

/** A payload failed its schema. The message names the source and every field at fault. */
export class BoundaryError extends Error {
  override readonly name = 'BoundaryError'
  readonly source: string
  readonly issues: readonly BoundaryIssue[]

  constructor(source: string, issues: readonly BoundaryIssue[]) {
    const detail = issues.map((issue) => `${issue.path || '(root)'}: ${issue.message}`).join('; ')
    super(`${source} failed its schema: ${detail}`)
    this.source = source
    this.issues = issues
  }
}

/**
 * zod reports where an issue is as an array of keys: `['salary', 'min']`, `[3, 'workMode']`.
 * This writes it the way you would reach it in code: `salary.min`, `[3].workMode`.
 */
export function formatPath(path: readonly PropertyKey[]): string {
  throw new Error('Not implemented')
}

/**
 * Check `input` against `schema` once, at the edge. Returns the parsed value, typed by the
 * schema, or throws a `BoundaryError` that says which fields are wrong.
 */
export function parseAtBoundary<T>(schema: z.ZodType<T>, input: unknown, source: string): T {
  throw new Error('Not implemented')
}
