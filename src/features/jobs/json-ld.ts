import type { Employer, Job } from '@/domain'

const EMPLOYMENT_TYPE = {
  'full-time': 'FULL_TIME',
  'part-time': 'PART_TIME',
  contract: 'CONTRACTOR',
  internship: 'INTERN',
} as const

/** The job as schema.org data: what a search engine reads to show it as a job result. */
export function jobPostingJsonLd(job: Job, employer: Employer) {
  return {
    '@context': 'https://schema.org',
    '@type': 'JobPosting',
    title: job.title,
    description: `${job.title} at ${employer.name}. Skills: ${job.skills.join(', ')}.`,
    datePosted: job.postedAt,
    employmentType: EMPLOYMENT_TYPE[job.employmentType],
    hiringOrganization: { '@type': 'Organization', name: employer.name },
    jobLocation: { '@type': 'Place', address: job.location },
    ...(job.workMode === 'remote' && { jobLocationType: 'TELECOMMUTE' }),
    ...(job.salary && {
      baseSalary: {
        '@type': 'MonetaryAmount',
        currency: job.salary.currency,
        value: {
          '@type': 'QuantitativeValue',
          minValue: job.salary.min,
          maxValue: job.salary.max,
          unitText: job.salary.period === 'year' ? 'YEAR' : 'MONTH',
        },
      },
    }),
  }
}

/** JSON for a <script> tag: "<" is escaped so a job title can never close the tag. */
export const toScriptJson = (data: object) => JSON.stringify(data).replace(/</g, '\\u003c')
