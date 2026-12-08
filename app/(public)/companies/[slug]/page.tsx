import { notFound } from 'next/navigation'
import { JobList, getCompany, getJobsByEmployer } from '@/features/jobs'

type Props = PageProps<'/companies/[slug]'>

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
