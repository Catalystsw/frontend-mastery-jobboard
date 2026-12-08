import Form from 'next/form'
import Link from 'next/link'
import type { JobFilters as Filters } from '@/domain'
import { SENIORITIES, WORK_MODES } from '../filters'
import { SENIORITY_LABEL, WORK_MODE_LABEL } from '../format'

/**
 * A plain GET form: submitting it puts the filters in the query string, and the page
 * reads them back on the server. The filters need no state and no 'use client'.
 */
export function JobFilters({ filters }: { filters: Filters }) {
  return (
    <Form action="/jobs" className="filters" aria-label="Filters">
      <div className="filters-head">
        <h2>Filters</h2>
        <Link href="/jobs" className="link-button">Clear</Link>
      </div>

      <label className="field">
        <span>Search</span>
        <input type="search" name="q" defaultValue={filters.query} placeholder="Role, company or skill" />
      </label>

      <fieldset className="filter-group">
        <legend>Work mode</legend>
        {WORK_MODES.map((mode) => (
          <label key={mode} className="check">
            <input type="checkbox" name="mode" value={mode} defaultChecked={filters.workMode.includes(mode)} />
            <span>{WORK_MODE_LABEL[mode]}</span>
          </label>
        ))}
      </fieldset>

      <fieldset className="filter-group">
        <legend>Seniority</legend>
        {SENIORITIES.map((level) => (
          <label key={level} className="check">
            <input type="checkbox" name="level" value={level} defaultChecked={filters.seniority.includes(level)} />
            <span>{SENIORITY_LABEL[level]}</span>
          </label>
        ))}
      </fieldset>

      <label className="field">
        <span>Minimum salary (EGP-equivalent / mo)</span>
        <select name="min" defaultValue={String(filters.minSalary ?? '')}>
          <option value="">Any</option>
          <option value="30000">30k</option>
          <option value="50000">50k</option>
          <option value="80000">80k</option>
        </select>
      </label>

      <button type="submit" className="primary-button">Apply filters</button>
    </Form>
  )
}
