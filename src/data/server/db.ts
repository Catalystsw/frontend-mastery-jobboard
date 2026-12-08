import 'server-only'
import type { Application, Employer, Job } from '@/domain'
import { EMPLOYERS } from '@/data/fixtures/employers'
import { JOBS } from '@/data/fixtures/jobs'
import { wait } from './latency'

/**
 * The fake database: four tables in memory, seeded from the fixtures.
 * It lives on the server only, and it forgets everything when the server restarts.
 */
interface Tables {
  jobs: Job[]
  employers: Employer[]
  applications: { userId: string; application: Application }[]
  saved: { userId: string; jobId: string }[]
}

const seed = (): Tables => ({
  jobs: structuredClone(JOBS),
  employers: structuredClone(EMPLOYERS),
  applications: [
    {
      userId: 'u1',
      application: { status: 'in-review', jobId: '5', submittedAt: '2026-08-23T10:00:00.000Z', reviewerName: 'Mona' },
    },
  ],
  saved: [{ userId: 'u1', jobId: '7' }],
})

// One copy for the whole server process, the same way a real app keeps one database client.
const globalForDb = globalThis as typeof globalThis & { rasmiDb?: Tables }
export const tables = (globalForDb.rasmiDb ??= seed())

/** Every query waits first, so a read behaves like the network round trip it stands in for. */
export const roundTrip = () => wait(300)
