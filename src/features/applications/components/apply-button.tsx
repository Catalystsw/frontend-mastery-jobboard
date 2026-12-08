'use client'

import { useActionState } from 'react'
import { apply } from '../actions'

/** A client component: it has a pending state, and it shows what the action answered. */
export function ApplyButton({ jobId }: { jobId: string }) {
  const [state, action, isPending] = useActionState(apply, {})
  const isDone = Boolean(state.ok)

  return (
    <form action={action}>
      <input type="hidden" name="jobId" value={jobId} />
      <button
        type="submit"
        className={`apply-button${isDone ? ' is-done' : ''}`}
        disabled={isPending || isDone}
      >
        {isDone ? 'Application sent ✓' : isPending ? 'Sending…' : 'Apply now'}
      </button>
      {state.error && <p role="alert" className="form-error">{state.error}</p>}
    </form>
  )
}
