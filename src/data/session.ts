import 'server-only'
import { cache } from 'react'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import type { User } from '@/domain'
import { USERS } from '@/data/fixtures/users'
import { SESSION_COOKIE } from './session-cookie'

/**
 * The session lives in one httpOnly cookie that holds the user's id. JavaScript in the
 * browser cannot read it; only the server can. (A real app signs or encrypts the value.)
 */

/** Who is asking? Null when nobody is logged in. Runs once per request, however often it is called. */
export const getSession = cache(async (): Promise<User | null> => {
  const userId = (await cookies()).get(SESSION_COOKIE)?.value
  return USERS.find((user) => user.id === userId) ?? null
})

/** The check every protected page and every server action starts with. */
export async function verifySession(): Promise<User> {
  const user = await getSession()
  if (!user) redirect('/login')
  return user
}

export async function createSession(userId: string): Promise<void> {
  const store = await cookies()
  store.set(SESSION_COOKIE, userId, { httpOnly: true, secure: true, sameSite: 'lax', path: '/' })
}

export async function deleteSession(): Promise<void> {
  const store = await cookies()
  store.delete(SESSION_COOKIE)
}
