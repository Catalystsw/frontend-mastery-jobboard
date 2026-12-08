import type { Metadata } from 'next'
import Link from 'next/link'
import type { ReactNode } from 'react'
import { SITE_URL } from '@/data/site'
import '@/styles/global.css'

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  // A page that sets title: 'Jobs' gets "Jobs · Rasmi". A page that sets none gets the default.
  title: { default: 'Rasmi — frontend jobs', template: '%s · Rasmi' },
  description: 'Frontend roles at product companies across the region.',
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div className="shell">
          <div className="glow" aria-hidden="true" />
          <header className="topbar">
            <Link href="/" className="brand">
              <span className="brand-mark" aria-hidden="true" />
              <span className="brand-name">Rasmi</span>
              <span className="brand-tag">frontend jobs</span>
            </Link>
            <nav className="topbar-actions">
              <Link href="/jobs" className="ghost-button">Jobs</Link>
              <Link href="/dashboard" className="ghost-button">Dashboard</Link>
              <Link href="/login" className="primary-button">Log in</Link>
            </nav>
          </header>
          <main className="page">{children}</main>
        </div>
      </body>
    </html>
  )
}
