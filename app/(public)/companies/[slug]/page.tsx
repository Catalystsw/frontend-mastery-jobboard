// #placeholder
// #region solution step-5
import type { Metadata } from 'next'
// #endregion
import { notFound } from 'next/navigation'
import { JobList, getCompany, getJobsByEmployer } from '@/features/jobs'

type Props = PageProps<'/companies/[slug]'>

// #placeholder
// #region solution step-5
// As on a job's page: a company that was not built with the site waits for its full page once.
export const instant = false

/** Our own profile is built with the site. Every other company is built on its first visit. */
export function generateStaticParams() {
  return [{ slug: 'rasmi' }]
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const company = await getCompany(slug)
  if (!company) return { title: 'Company not found' }

  return {
    title: `${company.name} jobs`,
    description: `Open frontend roles at ${company.name}, ${company.location}.`,
    alternates: { canonical: `/companies/${slug}` },
  }
}

// #endregion
export default async function CompanyPage({ params }: Props) {
  const { slug } = await params
  const company = await getCompany(slug)
  if (!company) notFound()
  const jobs = await getJobsByEmployer(company.id)

  return (
    <>
      <section className="hero">
        <h1>{company.name}</h1>
        <p>
          {company.location} · {company.employeeCount} people
        </p>
      </section>

      <h2 className="section-title">Open roles ({jobs.length})</h2>
      <JobList jobs={jobs} />
    </>
  )
}
