import type { User } from '@/domain'
import { USERS } from '@/data/fixtures/users'
import { searchJobs } from '@/data/server/jobs-server'
import { EMPTY_FILTERS } from './filters'

// The three things an action touches outside this repo: the cache, the cookie, the redirect.
const { updateTag, session } = vi.hoisted(() => ({
  updateTag: vi.fn(),
  session: { user: null as User | null },
}))

vi.mock('next/cache', () => ({ updateTag, revalidatePath: vi.fn(), cacheTag: vi.fn(), cacheLife: vi.fn() }))
vi.mock('@/data/session', () => ({
  verifySession: async () => {
    if (!session.user) throw new Error('NEXT_REDIRECT /login')
    return session.user
  },
}))

const { postJob } = await import('./actions')

const [seeker, company] = USERS as [User, User]

const jobForm = (title: string) => {
  const form = new FormData()
  const fields = { title, location: 'Cairo, Egypt', workMode: 'remote', seniority: 'senior', salaryMin: '50000', salaryMax: '70000', skills: 'React' }
  for (const [name, value] of Object.entries(fields)) form.set(name, value)
  return form
}

const titles = async () => (await searchJobs(EMPTY_FILTERS)).map((job) => job.title)

describe('postJob: the checks live inside the action', () => {
  beforeEach(() => {
    updateTag.mockClear()
    session.user = null
  })

  it('sends a visitor with no session to /login, and writes nothing', async () => {
    await expect(postJob({}, jobForm('Posted by nobody'))).rejects.toThrow('NEXT_REDIRECT')
    expect(await titles()).not.toContain('Posted by nobody')
  })

  it('refuses a job seeker, and writes nothing', async () => {
    session.user = seeker
    await expect(postJob({}, jobForm('Posted by a seeker'))).rejects.toThrow()
    expect(await titles()).not.toContain('Posted by a seeker')
  })

  it('answers invalid input with an error, and writes nothing', async () => {
    session.user = company
    const state = await postJob({}, jobForm('Dev'))
    expect(state.error).toBeDefined()
    expect(await titles()).not.toContain('Dev')
  })

  it('saves a valid job for the company', async () => {
    session.user = company
    const state = await postJob({}, jobForm('Design Systems Engineer'))
    expect(state.ok).toBeDefined()
    expect(await titles()).toContain('Design Systems Engineer')
  })

  // The one test that is red on `start`: the write lands, and the cached lists never hear of it.
  it("tells the cache that the 'jobs' lists are out of date", async () => {
    session.user = company
    await postJob({}, jobForm('Rendering Engineer'))
    expect(updateTag).toHaveBeenCalledWith('jobs')
  })
})
