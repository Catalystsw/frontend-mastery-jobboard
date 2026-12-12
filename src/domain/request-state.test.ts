import { describe, expect, expectTypeOf, it, vi } from 'vitest'
import { matchRequest, type RequestHandlers, type RequestState } from './request-state'

type Jobs = RequestState<string[]>

const label = (state: Jobs) =>
  matchRequest(state, {
    idle: () => 'Search for a role',
    loading: () => 'Loading…',
    success: ({ data }) => `${data.length} roles`,
    error: ({ error }) => `Could not load: ${error.message}`,
  })

describe('RequestState', () => {
  it('is four states told apart by status, never a set of booleans', () => {
    expectTypeOf<Jobs>().toEqualTypeOf<
      | { status: 'idle' }
      | { status: 'loading' }
      | { status: 'success'; data: string[] }
      | { status: 'error'; error: Error }
    >()

    const states: Jobs[] = [
      { status: 'idle' },
      { status: 'loading' },
      { status: 'success', data: ['Frontend Engineer', 'Design Engineer'] },
      { status: 'error', error: new Error('offline') },
    ]
    expect(states.map(label)).toEqual([
      'Search for a role',
      'Loading…',
      '2 roles',
      'Could not load: offline',
    ])
  })

  it('makes reading data outside success a compile error', () => {
    const roleCount = (state: Jobs) =>
      matchRequest(state, {
        idle: () => 0,
        loading: (loading) => {
          // @ts-expect-error -- a loading request has no data to read yet
          return loading.data?.length ?? 0
        },
        success: (success) => success.data.length,
        error: () => 0,
      })

    expect(roleCount({ status: 'loading' })).toBe(0)
    expect(roleCount({ status: 'success', data: ['a', 'b'] })).toBe(2)
  })
})

describe('matchRequest', () => {
  it('calls only the handler for the current status, with that state', () => {
    const handlers = {
      idle: vi.fn(() => 0),
      loading: vi.fn(() => 0),
      success: vi.fn(({ data }: { data: string[] }) => data.length),
      error: vi.fn(() => -1),
    }
    const state: Jobs = { status: 'success', data: ['a', 'b', 'c'] }

    expect(matchRequest(state, handlers)).toBe(3)
    expect(handlers.success).toHaveBeenCalledWith(state)
    expect(handlers.idle).not.toHaveBeenCalled()
    expect(handlers.loading).not.toHaveBeenCalled()
    expect(handlers.error).not.toHaveBeenCalled()
  })

  it('hands each handler its own state, and returns what the handlers return', () => {
    expectTypeOf<Parameters<RequestHandlers<string[], number>['success']>[0]>().toEqualTypeOf<{
      status: 'success'
      data: string[]
    }>()
    expectTypeOf<Parameters<RequestHandlers<string[], number>['error']>[0]>().toEqualTypeOf<{
      status: 'error'
      error: Error
    }>()

    const timeout = new Error('timeout')
    const result = matchRequest<string[], Error | null>(
      { status: 'error', error: timeout },
      {
        idle: () => null,
        loading: () => null,
        success: () => null,
        error: (state) => state.error,
      },
    )

    expectTypeOf(result).toEqualTypeOf<Error | null>()
    expect(result).toBe(timeout)
  })

  it('throws, naming it, on a status that skipped the types', () => {
    const smuggled = { status: 'cancelled' } as unknown as Jobs

    expect(() => label(smuggled)).toThrow(/cancelled/)
  })
})
