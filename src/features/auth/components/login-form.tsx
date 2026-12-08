'use client'

import { useActionState } from 'react'
import { login } from '../actions'

/** A client component only because it shows the error the action answered. */
export function LoginForm() {
  const [state, action, isPending] = useActionState(login, {})

  return (
    <form action={action} className="form">
      <label className="field">
        <span>Email</span>
        <input name="email" type="email" required autoComplete="username" />
      </label>
      <label className="field">
        <span>Password</span>
        <input name="password" type="password" required autoComplete="current-password" />
      </label>
      <button type="submit" className="primary-button" disabled={isPending}>
        {isPending ? 'Logging in…' : 'Log in'}
      </button>
      {state.error && <p role="alert" className="form-error">{state.error}</p>}
    </form>
  )
}
