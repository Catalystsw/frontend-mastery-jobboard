import { parseJobInput } from './validation'

const form = (fields: Record<string, string>) => {
  const data = new FormData()
  for (const [name, value] of Object.entries(fields)) data.set(name, value)
  return data
}

const valid = {
  title: 'Frontend Engineer',
  location: 'Cairo, Egypt',
  workMode: 'hybrid',
  seniority: 'mid',
  salaryMin: '40000',
  salaryMax: '60000',
  skills: 'React, TypeScript',
}

describe('parseJobInput: nothing reaches the database unchecked', () => {
  it('accepts a complete form and shapes it like a Job', () => {
    const result = parseJobInput(form(valid))
    expect(result).toEqual({
      ok: true,
      data: {
        title: 'Frontend Engineer',
        location: 'Cairo, Egypt',
        workMode: 'hybrid',
        seniority: 'mid',
        employmentType: 'full-time',
        salary: { currency: 'EGP', min: 40000, max: 60000, period: 'month' },
        skills: ['React', 'TypeScript'],
      },
    })
  })

  it.each([
    ['a title that is too short', { title: 'Dev' }],
    ['a work mode that does not exist', { workMode: 'on-the-moon' }],
    ['a salary with the higher number first', { salaryMin: '90000', salaryMax: '10000' }],
    ['no skills', { skills: ' , ' }],
  ])('rejects %s', (_label, change) => {
    const result = parseJobInput(form({ ...valid, ...change }))
    expect(result.ok).toBe(false)
  })
})
