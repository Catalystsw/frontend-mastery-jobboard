import type * as z from 'zod'

// #note The boundary: the one line where data from outside the app (a response, JSON.parse,
// #note localStorage, a URL) is checked against a schema. `res.json()` is typed `any`, so a
// #note `Promise<Job[]>` on a fetch is a promise nobody verified. This is what verifies it.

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
  // #hint 1 Walk the keys, building a string. A number is an array index and goes in brackets, `[3]`. Anything else is a property: joined with a dot, except at the very start.
  // #region solution
  return path.reduce<string>((out, key) => {
    if (typeof key === 'number') return `${out}[${key}]`
    return out ? `${out}.${String(key)}` : String(key)
  }, '')
  // #endregion
}

/**
 * Check `input` against `schema` once, at the edge. Returns the parsed value, typed by the
 * schema, or throws a `BoundaryError` that says which fields are wrong.
 */
export function parseAtBoundary<T>(schema: z.ZodType<T>, input: unknown, source: string): T {
  // #hint 2 `schema.safeParse(input)` never throws: it hands back `{ success: true, data }` or `{ success: false, error }`, itself a discriminated union, so checking `success` narrows it.
  // #hint 3 On failure, `error.issues` lists every problem, each with a `path` array and a `message`. Map them through `formatPath` into `BoundaryIssue`s and throw one `BoundaryError` with all of them, so a payload with two bad fields is fixed in one go.
  // #hint 4 The return type is `T`, the type the schema describes. Nothing here is annotated `any`, and nothing needs a cast: the generic carries the type from the schema you pass in to the value you get back.
  // #region solution
  const result = schema.safeParse(input)
  if (result.success) return result.data
  throw new BoundaryError(
    source,
    result.error.issues.map((issue) => ({ path: formatPath(issue.path), message: issue.message })),
  )
  // #endregion
}
