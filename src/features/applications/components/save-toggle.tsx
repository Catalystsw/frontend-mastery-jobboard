'use client'

import { useActionState } from 'react'
import { saveJob } from '../actions'

/** A client component: the label flips between Save and Saved as the action answers. */
export function SaveToggle({ jobId }: { jobId: string }) {
  const [state, action, isPending] = useActionState(saveJob, {})
  const isSaved = state.ok === 'Saved'

  return (
    <form action={action}>
      <input type="hidden" name="jobId" value={jobId} />
      <button type="submit" className="ghost-button" aria-pressed={isSaved} disabled={isPending}>
        {isSaved ? '★ Saved' : '☆ Save'}
      </button>
      {state.error && <p role="alert" className="form-error">{state.error}</p>}
    </form>
  )
}
