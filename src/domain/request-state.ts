import { assertNever } from './assert-never'

// The state of one request: the jobs search, an apply, a profile save.
// Three booleans describe eight combinations and a request only has four states, so
// half of what the boolean version can hold is a bug waiting for a render to show it.

/**
 * A request is in exactly one of four states, and each state carries only its own data:
 * `data` exists on success and nowhere else, `error` on failure and nowhere else.
 */
export type RequestState<T> = {
  isLoading: boolean
  error: Error | null
  data: T | null
}

/** One handler per status, each handed only its own state. */
export type RequestHandlers<T, R> = Record<string, (state: RequestState<T>) => R>

/**
 * Render (or compute) one thing per state, with no `if (isLoading && !error)` chains:
 *
 *   matchRequest(jobs, {
 *     idle: () => null,
 *     loading: () => 'Loading…',
 *     success: ({ data }) => `${data.length} roles`,
 *     error: ({ error }) => error.message,
 *   })
 */
export function matchRequest<T, R>(state: RequestState<T>, handlers: RequestHandlers<T, R>): R {
  throw new Error('Not implemented')
}
