import { EMPTY_FILTERS, parseFilters } from './filters'

describe('parseFilters: the query string is user input', () => {
  it('returns the empty filters for an empty query string', () => {
    expect(parseFilters({})).toEqual(EMPTY_FILTERS)
  })

  it('reads one value and repeated values alike', () => {
    expect(parseFilters({ q: ' react ', mode: 'remote', level: ['senior', 'staff'], min: '50000' })).toEqual({
      query: 'react',
      workMode: ['remote'],
      seniority: ['senior', 'staff'],
      minSalary: 50000,
    })
  })

  it('drops values it does not know', () => {
    const filters = parseFilters({ mode: ['remote', 'on-the-moon'], level: 'boss', min: 'lots' })
    expect(filters).toEqual({ ...EMPTY_FILTERS, workMode: ['remote'] })
  })
})
