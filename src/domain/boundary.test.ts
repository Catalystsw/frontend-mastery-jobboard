import { describe, expect, expectTypeOf, it } from 'vitest'
import * as z from 'zod'
import { BoundaryError, formatPath, parseAtBoundary } from './boundary'

// The schema from the lesson, so these tests check the boundary and nothing else.
const ListingSchema = z.object({
  id: z.string(),
  title: z.string(),
  remote: z.boolean(),
  salary: z.number().optional(),
})
type Listing = z.infer<typeof ListingSchema>

const listing = { id: 'l1', title: 'Frontend Engineer', remote: true }

/** Runs `parse` and hands back what it threw. Fails the test if it threw nothing. */
const thrownBy = (parse: () => unknown): BoundaryError => {
  try {
    parse()
  } catch (error) {
    expect(error).toBeInstanceOf(BoundaryError)
    return error as BoundaryError
  }
  throw new Error('expected the parse to throw, and it returned')
}

describe('formatPath', () => {
  it('writes a path the way you would reach the field in code', () => {
    expect(formatPath(['remote'])).toBe('remote')
    expect(formatPath(['salary', 'min'])).toBe('salary.min')
    expect(formatPath([3, 'workMode'])).toBe('[3].workMode')
    expect(formatPath(['jobs', 0, 'skills', 2])).toBe('jobs[0].skills[2]')
  })

  it('writes the payload itself as an empty path', () => {
    expect(formatPath([])).toBe('')
  })
})

describe('parseAtBoundary', () => {
  it('returns the parsed value, typed by the schema it was given', () => {
    const input: unknown = JSON.parse(JSON.stringify(listing))
    const parsed = parseAtBoundary(ListingSchema, input, 'GET /listings/l1')

    const parseList = (body: unknown) => parseAtBoundary(z.array(ListingSchema), body, 'listings')

    expectTypeOf(parsed).toEqualTypeOf<Listing>()
    expectTypeOf(parseList).returns.toEqualTypeOf<Listing[]>()
    expect(parsed).toEqual(listing)
  })

  it("stops remote: 'yes' at the edge, with an error that names the source and the field", () => {
    const error = thrownBy(() =>
      parseAtBoundary(ListingSchema, { ...listing, remote: 'yes' }, 'GET /listings/l1'),
    )

    expect(error.source).toBe('GET /listings/l1')
    expect(error.issues).toEqual([{ path: 'remote', message: expect.any(String) }])
    expect(error.message).toMatch(/^GET \/listings\/l1 failed its schema: remote: /)
  })

  it('reports every bad field at once, not only the first', () => {
    const error = thrownBy(() =>
      parseAtBoundary(ListingSchema, { id: 7, title: 'Frontend Engineer', remote: 'yes' }, 'listing'),
    )

    expect(error.issues.map((issue) => issue.path)).toEqual(['id', 'remote'])
  })

  it('points into a list: the index, then the field', () => {
    const error = thrownBy(() =>
      parseAtBoundary(z.array(ListingSchema), [listing, { ...listing, remote: 'yes' }], 'listings'),
    )

    expect(error.issues.map((issue) => issue.path)).toEqual(['[1].remote'])
    expect(error.message).toContain('[1].remote')
  })

  it('rejects a payload that is not even an object, at the root', () => {
    const error = thrownBy(() => parseAtBoundary(ListingSchema, null, 'listing'))

    expect(error.issues.map((issue) => issue.path)).toEqual([''])
    expect(error.message).toContain('(root)')
  })
})
