import { assertNever } from './assert-never'

// The state of one request: the jobs search, an apply, a profile save.
// Three booleans describe eight combinations and a request only has four states, so
// half of what the boolean version can hold is a bug waiting for a render to show it.

/**
 * A request is in exactly one of four states, and each state carries only its own data:
 * `data` exists on success and nowhere else, `error` on failure and nowhere else.
 */
// TODO 1: Replace the booleans with a union of four object types told apart by a `status` tag: idle, loading, success with `data: T`, error with `error: Error`. Reading `state.data` on a loading request then fails to compile, which is the point.
export type RequestState<T> = {
  isLoading: boolean
  error: Error | null
  data: T | null
}

/** One handler per status, each handed only its own state. */
// TODO 2: A mapped type over the tags: `[S in RequestState<T>['status']]` loops over the four statuses, and `Extract<RequestState<T>, { status: S }>` picks the one state with that tag. A missing handler is then a compile error, not a blank screen.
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
  // TODO 3: A switch on `state.status`, one case per status, each passing the narrowed `state` to its handler. `handlers[state.status](state)` looks shorter, but TypeScript cannot prove the handler and the state belong together; the switch lets it check every case.
  // TODO 4: End the switch with `assertNever(state)`, the same three lines `describeApplication` uses.
  throw new Error('Not implemented')
}
