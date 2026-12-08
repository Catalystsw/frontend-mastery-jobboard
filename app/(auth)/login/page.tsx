import type { Metadata } from 'next'
import { LoginForm } from '@/features/auth'

export const metadata: Metadata = { title: 'Log in' }

export default function LoginPage() {
  return (
    <section className="card narrow">
      <h1 className="page-title">Log in</h1>
      <LoginForm />
      <p className="hint">
        Demo accounts: <code>seeker@rasmi.test</code> or <code>company@rasmi.test</code>, password{' '}
        <code>rasmi123</code>.
      </p>
    </section>
  )
}
