import { assertNever } from './assert-never'

// #note The state of one request: the jobs search, an apply, a profile save.
// #note Three booleans describe eight combinations and a request only has four states, so
// #note half of what the boolean version can hold is a bug waiting for a render to show it.

/**
 * A request is in exactly one of four states, and each state carries only its own data:
 * `data` exists on success and nowhere else, `error` on failure and nowhere else.
 */
// #hint 1 Replace the booleans with a union of four object types told apart by a `status` tag: idle, loading, success with `data: T`, error with `error: Error`. Reading `state.data` on a loading request then fails to compile, which is the point.
// #placeholder export type RequestState<T> = {
// #placeholder   isLoading: boolean
// #placeholder   error: Error | null
// #placeholder   data: T | null
// #placeholder }
// #region solution
export type RequestState<T> =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; data: T }
  | { status: 'error'; error: Error }
// #endregion

/** One handler per status, each handed only its own state. */
// #hint 2 A mapped type over the tags: `[S in RequestState<T>['status']]` loops over the four statuses, and `Extract<RequestState<T>, { status: S }>` picks the one state with that tag. A missing handler is then a compile error, not a blank screen.
// #placeholder export type RequestHandlers<T, R> = Record<string, (state: RequestState<T>) => R>
// #region solution
export type RequestHandlers<T, R> = {
  [S in RequestState<T>['status']]: (state: Extract<RequestState<T>, { status: S }>) => R
}
// #endregion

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
  // #hint 3 A switch on `state.status`, one case per status, each passing the narrowed `state` to its handler. `handlers[state.status](state)` looks shorter, but TypeScript cannot prove the handler and the state belong together; the switch lets it check every case.
  // #hint 4 End the switch with `assertNever(state)`, the same three lines `describeApplication` uses.
  // #region solution
  switch (state.status) {
    case 'idle':
      return handlers.idle(state)
    case 'loading':
      return handlers.loading(state)
    case 'success':
      return handlers.success(state)
    case 'error':
      return handlers.error(state)
    default:
      return assertNever(state)
  }
  // #endregion
}
