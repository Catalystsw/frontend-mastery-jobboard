'use server'

import { redirect } from 'next/navigation'
import type { ActionState } from '@/domain'
import { DEMO_PASSWORD, USERS } from '@/data/fixtures/users'
import { createSession, deleteSession } from '@/data/session'

export async function login(_previous: ActionState, form: FormData): Promise<ActionState> {
  const email = String(form.get('email') ?? '').trim().toLowerCase()
  const password = String(form.get('password') ?? '')

  const user = USERS.find((candidate) => candidate.email === email)
  // One message for both mistakes, so the form never tells a stranger which emails exist.
  if (!user || password !== DEMO_PASSWORD) return { error: 'Wrong email or password.' }

  await createSession(user.id)
  redirect('/dashboard')
}

export async function logout(): Promise<void> {
  await deleteSession()
  redirect('/login')
}
