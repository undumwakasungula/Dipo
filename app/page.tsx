'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/lib/auth-context'
import Link from 'next/link'
import {
  Shield,
  ShoppingBag,
  CheckCircle2,
  ArrowRight,
  TrendingUp,
  Fingerprint,
  Users,
  Sparkles,
  Loader2,
} from 'lucide-react'
import { TrustGauge } from '@/components/dashboard/trust-gauge'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'

export default function HomePage() {
  const { user, loading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!loading && user) {
      router.push('/dashboard')
    }
  }, [user, loading, router])

  return (
    <div className="min-h-screen bg-[var(--dipo-cream)]">
      {/* Navbar */}
      <nav className="sticky top-0 z-50 border-b border-border bg-[var(--dipo-cream)]/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <Link href="/" className="text-2xl font-bold text-[var(--dipo-navy)]">
            DIPO
          </Link>
          <div className="hidden items-center gap-8 md:flex">
            <Link href="/" className="text-sm font-semibold text-[var(--dipo-navy)] underline underline-offset-4">
              Landing
            </Link>
            <Link href="/dashboard/loan-marketplace" className="text-sm font-medium text-muted-foreground hover:text-[var(--dipo-navy)]">
              Marketplace
            </Link>
            <Link href="/dashboard/trust-score" className="text-sm font-medium text-muted-foreground hover:text-[var(--dipo-navy)]">
              Trust Hub
            </Link>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/auth/login" className="text-sm font-medium text-muted-foreground hover:text-[var(--dipo-navy)]">
              Sign In
            </Link>
            <Link href="/auth/signup" className="button-gold">
              Join DIPO
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="mx-auto max-w-7xl px-6 py-16 lg:py-24">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div className="space-y-8">
            <Badge variant="gold">Now Live in Malawi</Badge>
            <h1
              className="text-4xl font-bold leading-tight text-[var(--dipo-charcoal)] md:text-5xl lg:text-6xl"
              style={{ fontFamily: 'var(--font-playfair), Georgia, serif' }}
            >
              Building Financial Trust for Everyone
            </h1>
            <p className="max-w-lg text-lg text-muted-foreground leading-relaxed">
              DIPO bridges the gap between local reputation and modern banking. Build your trusted
              financial identity and unlock opportunities across Malawi&apos;s financial ecosystem.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link href="/auth/signup" className="button-primary px-8 py-3 text-base">
                Get Started Now
              </Link>
              <Link href="#features" className="button-outline px-8 py-3 text-base">
                How it works
              </Link>
            </div>
          </div>

          {/* Trust Performance Card */}
          <div className="relative">
            <Card className="relative z-10 overflow-hidden">
              <p className="dipo-section-label mb-4">Trust Performance</p>
              <div className="flex flex-col items-center">
                <TrustGauge score={782} maxScore={1000} size="lg" tier="Platinum Tier" />
                <div className="mt-4 flex items-center gap-2 text-sm text-[var(--dipo-green)]">
                  <CheckCircle2 className="h-4 w-4" />
                  <span className="font-medium">High Fidelity</span>
                </div>
              </div>
              <div className="mt-6 rounded-xl bg-[var(--dipo-cream-dark)] p-4">
                <p className="mb-1 text-xs font-semibold uppercase tracking-widest text-[var(--dipo-gold)]">
                  DIPO AI Insight
                </p>
                <p className="text-sm text-muted-foreground italic">
                  &ldquo;Your liquidity score increased 14 points this month due to consistent VSLA
                  contributions and on-time loan repayments.&rdquo;
                </p>
              </div>
            </Card>

            {/* Floating Digital Identity Card */}
            <Card className="absolute -bottom-6 -right-4 z-20 w-56 shadow-lg lg:-right-8">
              <p className="dipo-section-label mb-3">Digital Identity</p>
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--dipo-navy)] text-sm font-bold text-white">
                  MK
                </div>
                <div>
                  <p className="text-sm font-semibold">Maliko Kumwenda</p>
                  <p className="text-xs text-muted-foreground">DIPO-MW-AB12-CD34</p>
                </div>
              </div>
              <div className="mt-3">
                <div className="mb-1 flex justify-between text-xs">
                  <span className="text-muted-foreground">Verified</span>
                  <span className="font-semibold text-[var(--dipo-green)]">92%</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-muted">
                  <div className="h-full w-[92%] rounded-full bg-[var(--dipo-green)]" />
                </div>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* Partners */}
      <section className="border-y border-border bg-white py-12">
        <div className="mx-auto max-w-7xl px-6 text-center">
          <p className="dipo-section-label mb-8">Trusted by Leading Malawian Institutions</p>
          <div className="flex flex-wrap items-center justify-center gap-8 md:gap-16 opacity-60 grayscale">
            {['Airtel Money', 'TNM Mpamba', 'National Bank', 'FDH Bank'].map((partner) => (
              <span key={partner} className="text-lg font-bold text-muted-foreground">
                {partner}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="mx-auto max-w-7xl px-6 py-20">
        <h2
          className="mb-12 text-center text-3xl font-bold text-[var(--dipo-charcoal)] md:text-4xl"
          style={{ fontFamily: 'var(--font-playfair), Georgia, serif' }}
        >
          Modern Infrastructure for Malawian Finance
        </h2>
        <div className="grid gap-6 md:grid-cols-2">
          {/* One Identity */}
          <Card className="md:col-span-1">
            <h3 className="mb-3 text-xl font-bold text-[var(--dipo-navy)]">
              The &lsquo;One Identity&rsquo; Protocol
            </h3>
            <p className="mb-6 text-sm text-muted-foreground leading-relaxed">
              One DIPO ID connects your mobile money history, savings group contributions, and
              utility payments into a single trusted financial profile.
            </p>
            <div className="space-y-3">
              {[
                { label: 'Airtel Money History', done: true },
                { label: 'Village Savings Group', done: true },
                { label: 'Utility Bill (Escom)', done: false },
              ].map(({ label, done }) => (
                <div key={label} className="flex items-center gap-3 rounded-xl bg-[var(--dipo-cream-dark)] px-4 py-3">
                  {done ? (
                    <CheckCircle2 className="h-4 w-4 text-[var(--dipo-green)]" />
                  ) : (
                    <Loader2 className="h-4 w-4 animate-spin text-[var(--dipo-gold)]" />
                  )}
                  <span className="text-sm font-medium">{label}</span>
                </div>
              ))}
            </div>
          </Card>

          {/* AI Trust */}
          <Card variant="brown">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="mb-3 text-xl font-bold">AI-Driven Trust</h3>
                <p className="text-sm opacity-80 leading-relaxed">
                  Our AI engine continuously evaluates savings consistency, repayment history, and
                  identity verification to generate your Trust Score.
                </p>
              </div>
              <Sparkles className="h-6 w-6 opacity-60" />
            </div>
            <div className="mt-8">
              <p className="mb-3 text-xs font-semibold uppercase tracking-widest opacity-70">
                Real-Time Risk Assessment
              </p>
              <div className="flex items-end gap-2 h-16">
                {[40, 65, 55, 80, 70, 90, 85].map((h, i) => (
                  <div
                    key={i}
                    className="flex-1 rounded-t bg-white/30"
                    style={{ height: `${h}%` }}
                  />
                ))}
              </div>
            </div>
          </Card>

          {/* Marketplace */}
          <Card>
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--dipo-cream-dark)]">
                <ShoppingBag className="h-6 w-6 text-[var(--dipo-navy)]" />
              </div>
              <div>
                <h3 className="mb-2 text-xl font-bold text-[var(--dipo-navy)]">Marketplace</h3>
                <p className="text-sm text-muted-foreground">
                  Access fertilizer loans, SME capital, and salary advances tailored to your Trust Score.
                </p>
                <Link
                  href="/dashboard/loan-marketplace"
                  className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-[var(--dipo-navy)] hover:underline"
                >
                  Explore Hub <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </Card>

          {/* Regulated & Secure */}
          <Card variant="green" className="md:col-span-1">
            <div className="flex items-start gap-4">
              <Shield className="h-10 w-10 shrink-0 opacity-80" />
              <div>
                <h3 className="mb-2 text-xl font-bold">Regulated &amp; Secure</h3>
                <p className="text-sm opacity-90 leading-relaxed">
                  Regulated by the Reserve Bank of Malawi. Military-grade AES-256 encryption protects
                  every transaction and identity document.
                </p>
              </div>
            </div>
          </Card>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-6 pb-20">
        <div className="rounded-3xl bg-white px-8 py-16 text-center shadow-sm border border-border">
          <h2
            className="mb-4 text-3xl font-bold text-[var(--dipo-charcoal)] md:text-4xl"
            style={{ fontFamily: 'var(--font-playfair), Georgia, serif' }}
          >
            Start your journey to financial freedom today
          </h2>
          <p className="mx-auto mb-8 max-w-xl text-muted-foreground">
            Complete your 5-minute identity verification and begin building your Trust Score across
            Malawi&apos;s financial ecosystem.
          </p>
          <Link href="/auth/signup" className="button-primary px-10 py-3.5 text-base">
            Create Your DIPO Identity
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-[var(--dipo-cream-dark)] px-6 py-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 sm:flex-row">
          <div className="flex items-center gap-3">
            <span className="text-xl font-bold text-[var(--dipo-navy)]">DIPO</span>
            <span className="text-sm text-muted-foreground">
              © 2024 DIPO Malawi. Regulated by Reserve Bank of Malawi.
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
            <Link href="#" className="hover:text-[var(--dipo-navy)]">Privacy Policy</Link>
            <Link href="#" className="hover:text-[var(--dipo-navy)]">Terms of Service</Link>
            <Link href="#" className="hover:text-[var(--dipo-navy)]">Regulatory Disclosure</Link>
            <Link href="/dashboard/help" className="hover:text-[var(--dipo-navy)]">Contact Support</Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
