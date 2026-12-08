'use client'

import { useActionState } from 'react'
import { postJob } from '../actions'
import { SENIORITIES, WORK_MODES } from '../filters'
import { SENIORITY_LABEL, WORK_MODE_LABEL } from '../format'

/** A client component only because it shows what the action answered. */
export function PostJobForm() {
  const [state, action, isPending] = useActionState(postJob, {})

  return (
    <form action={action} className="form">
      <label className="field">
        <span>Title</span>
        <input name="title" required minLength={5} maxLength={80} />
      </label>
      <label className="field">
        <span>Location</span>
        <input name="location" required defaultValue="Cairo, Egypt" />
      </label>
      <div className="field-row">
        <label className="field">
          <span>Work mode</span>
          <select name="workMode" defaultValue="hybrid">
            {WORK_MODES.map((mode) => (
              <option key={mode} value={mode}>{WORK_MODE_LABEL[mode]}</option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>Level</span>
          <select name="seniority" defaultValue="mid">
            {SENIORITIES.map((level) => (
              <option key={level} value={level}>{SENIORITY_LABEL[level]}</option>
            ))}
          </select>
        </label>
      </div>
      <div className="field-row">
        <label className="field">
          <span>Salary from (EGP / mo)</span>
          <input name="salaryMin" type="number" required min={1} defaultValue={40000} />
        </label>
        <label className="field">
          <span>Salary to</span>
          <input name="salaryMax" type="number" required min={1} defaultValue={60000} />
        </label>
      </div>
      <label className="field">
        <span>Skills, separated by commas</span>
        <input name="skills" required defaultValue="React, TypeScript" />
      </label>

      <button type="submit" className="primary-button" disabled={isPending}>
        {isPending ? 'Posting…' : 'Post the job'}
      </button>
      {state.error && <p role="alert" className="form-error">{state.error}</p>}
      {state.ok && <p role="status" className="form-ok">{state.ok}</p>}
    </form>
  )
}
