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
  Fingerprint,
  Users,
  Sparkles,
  Loader2,
  IdCard,
  Landmark,
  Smartphone,
  TrendingUp,
  Globe,
} from 'lucide-react'
import { TrustGauge } from '@/components/dashboard/trust-gauge'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { FadeIn, Float } from '@/components/ui/motion'
import { IconBox } from '@/components/ui/icon-box'
import { AnimatedBars } from '@/components/ui/animated-chart'
import { HeroBackground, PartnerLogo, TrustShieldIllustration } from '@/components/illustrations/decorations'

const FEATURES = [
  {
    title: "The 'One Identity' Protocol",
    desc: 'One DIPO ID connects your mobile money history, savings group contributions, and utility payments into a single trusted financial profile.',
    icon: IdCard,
    variant: 'navy' as const,
    checklist: [
      { label: 'Airtel Money History', done: true },
      { label: 'Village Savings Group', done: true },
      { label: 'Utility Bill (Escom)', done: false },
    ],
  },
  {
    title: 'AI-Driven Trust',
    desc: 'Our AI engine continuously evaluates savings consistency, repayment history, and identity verification to generate your Trust Score.',
    icon: Sparkles,
    variant: 'brown' as const,
    isChart: true,
  },
  {
    title: 'Marketplace',
    desc: 'Access fertilizer loans, SME capital, and salary advances tailored to your Trust Score.',
    icon: ShoppingBag,
    variant: 'cream' as const,
    link: '/dashboard/loan-marketplace',
  },
  {
    title: 'Regulated & Secure',
    desc: 'Regulated by the Reserve Bank of Malawi. Military-grade AES-256 encryption protects every transaction and identity document.',
    icon: Shield,
    variant: 'green' as const,
    isShield: true,
  },
]

export default function HomePage() {
  const { user, loading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!loading && user) {
      router.push('/dashboard')
    }
  }, [user, loading, router])

  return (
    <div className="relative min-h-screen overflow-hidden bg-[var(--dipo-cream)]">
      <HeroBackground />

      {/* Navbar */}
      <nav className="sticky top-0 z-50 border-b border-border bg-[var(--dipo-cream)]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <Link href="/" className="group flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--dipo-navy)] text-sm font-bold text-white transition-transform group-hover:scale-105">
              D
            </div>
            <span className="text-2xl font-bold text-[var(--dipo-navy)]">DIPO</span>
          </Link>
          <div className="hidden items-center gap-8 md:flex">
            {[
              { href: '/', label: 'Landing', active: true },
              { href: '/dashboard/loan-marketplace', label: 'Marketplace' },
              { href: '/dashboard/trust-score', label: 'Trust Hub' },
            ].map(({ href, label, active }) => (
              <Link
                key={href}
                href={href}
                className={`text-sm font-medium transition-colors hover:text-[var(--dipo-navy)] ${active ? 'font-semibold text-[var(--dipo-navy)] underline underline-offset-4' : 'text-muted-foreground'}`}
              >
                {label}
              </Link>
            ))}
          </div>
          <div className="flex items-center gap-4">
            <Link href="/auth/login" className="text-sm font-medium text-muted-foreground transition-colors hover:text-[var(--dipo-navy)]">
              Sign In
            </Link>
            <Link href="/auth/signup" className="button-gold">
              Join DIPO
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative mx-auto max-w-7xl px-6 py-16 lg:py-24">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <FadeIn direction="up" delay={0}>
            <div className="space-y-8">
              <Badge variant="gold" className="dipo-animate-in">
                <Globe className="mr-1.5 h-3 w-3" /> Now Live in Malawi
              </Badge>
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
                <Link href="/auth/signup" className="button-primary px-8 py-3 text-base group">
                  Get Started Now
                  <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
                </Link>
                <Link href="#features" className="button-outline px-8 py-3 text-base">
                  How it works
                </Link>
              </div>
              {/* Trust indicators */}
              <div className="flex flex-wrap gap-6 pt-2">
                {[
                  { icon: Fingerprint, label: 'Biometric ID' },
                  { icon: TrendingUp, label: 'AI Trust Score' },
                  { icon: Landmark, label: 'Multi-Bank Access' },
                ].map(({ icon: Icon, label }) => (
                  <div key={label} className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Icon className="h-4 w-4 text-[var(--dipo-gold)]" />
                    <span>{label}</span>
                  </div>
                ))}
              </div>
            </div>
          </FadeIn>

          <FadeIn direction="left" delay={200}>
            <div className="relative">
              <div className="absolute -inset-4 rounded-3xl bg-gradient-to-br from-[var(--dipo-navy)]/5 to-[var(--dipo-gold)]/5 blur-xl" />
              <Card hover className="relative z-10 overflow-hidden">
                <div className="absolute right-0 top-0 h-32 w-32 rounded-full bg-[var(--dipo-gold)]/10 blur-2xl" />
                <p className="dipo-section-label mb-4">Trust Performance</p>
                <div className="flex flex-col items-center">
                  <TrustGauge score={782} maxScore={1000} size="lg" tier="Platinum Tier" />
                  <div className="mt-4 flex items-center gap-2 text-sm text-[var(--dipo-green)]">
                    <CheckCircle2 className="h-4 w-4 animate-pulse" />
                    <span className="font-medium">High Fidelity</span>
                  </div>
                </div>
                <div className="relative mt-6 overflow-hidden rounded-xl bg-[var(--dipo-cream-dark)] p-4">
                  <div className="dipo-shimmer absolute inset-0 opacity-30" />
                  <p className="relative mb-1 text-xs font-semibold uppercase tracking-widest text-[var(--dipo-gold)]">
                    <Sparkles className="mr-1 inline h-3 w-3" /> DIPO AI Insight
                  </p>
                  <p className="relative text-sm text-muted-foreground italic">
                    &ldquo;Your liquidity score increased 14 points this month due to consistent VSLA
                    contributions and on-time loan repayments.&rdquo;
                  </p>
                </div>
              </Card>

              <Float>
                <Card hover className="absolute -bottom-6 -right-4 z-20 w-56 shadow-xl lg:-right-8 dipo-slide-in-right" style={{ animationDelay: '0.5s' }}>
                  <p className="dipo-section-label mb-3">Digital Identity</p>
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-[var(--dipo-navy)] to-[var(--dipo-navy-light)] text-sm font-bold text-white shadow-md">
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
                      <div className="dipo-progress-grow h-full rounded-full bg-gradient-to-r from-[var(--dipo-green)] to-[var(--dipo-navy)]" style={{ width: '92%' }} />
                    </div>
                  </div>
                </Card>
              </Float>
            </div>
          </FadeIn>
        </div>
      </section>

      {/* Partners */}
      <section className="relative border-y border-border bg-white/80 py-12 backdrop-blur-sm">
        <div className="mx-auto max-w-7xl px-6 text-center">
          <FadeIn>
            <p className="dipo-section-label mb-8">Trusted by Leading Malawian Institutions</p>
            <div className="flex flex-wrap items-center justify-center gap-10 md:gap-16">
              {['Airtel Money', 'TNM Mpamba', 'National Bank', 'FDH Bank'].map((partner, i) => (
                <FadeIn key={partner} delay={i * 100}>
                  <PartnerLogo name={partner} />
                </FadeIn>
              ))}
            </div>
          </FadeIn>
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="relative mx-auto max-w-7xl px-6 py-20">
        <FadeIn>
          <h2
            className="mb-4 text-center text-3xl font-bold text-[var(--dipo-charcoal)] md:text-4xl"
            style={{ fontFamily: 'var(--font-playfair), Georgia, serif' }}
          >
            Modern Infrastructure for Malawian Finance
          </h2>
          <p className="mx-auto mb-12 max-w-2xl text-center text-muted-foreground">
            One registration. One identity. One Trust Score. Many financial opportunities.
          </p>
        </FadeIn>
        <div className="grid gap-6 md:grid-cols-2">
          {FEATURES.map((feature, i) => (
            <FadeIn key={feature.title} delay={i * 120}>
              {feature.title.includes('AI') ? (
                <Card variant="brown" hover className="group h-full">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="mb-4 flex items-center gap-3">
                        <IconBox icon={feature.icon} variant="brown" animate />
                        <h3 className="text-xl font-bold">{feature.title}</h3>
                      </div>
                      <p className="text-sm opacity-80 leading-relaxed">{feature.desc}</p>
                    </div>
                  </div>
                  <div className="mt-8">
                    <p className="mb-3 text-xs font-semibold uppercase tracking-widest opacity-70">
                      Real-Time Risk Assessment
                    </p>
                    <AnimatedBars values={[40, 65, 55, 80, 70, 90, 85]} />
                  </div>
                </Card>
              ) : feature.isShield ? (
                <Card variant="green" hover className="group h-full">
                  <div className="flex items-start gap-4">
                    <TrustShieldIllustration className="h-16 w-16 shrink-0" />
                    <div>
                      <h3 className="mb-2 text-xl font-bold">{feature.title}</h3>
                      <p className="text-sm opacity-90 leading-relaxed">{feature.desc}</p>
                    </div>
                  </div>
                </Card>
              ) : feature.checklist ? (
                <Card hover className="group h-full">
                  <div className="mb-4 flex items-center gap-3">
                    <IconBox icon={feature.icon} variant={feature.variant} animate />
                    <h3 className="text-xl font-bold text-[var(--dipo-navy)]">{feature.title}</h3>
                  </div>
                  <p className="mb-6 text-sm text-muted-foreground leading-relaxed">{feature.desc}</p>
                  <div className="space-y-3">
                    {feature.checklist.map(({ label, done }) => (
                      <div key={label} className="flex items-center gap-3 rounded-xl bg-[var(--dipo-cream-dark)] px-4 py-3 transition-colors hover:bg-[var(--dipo-cream-dark)]/80">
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
              ) : (
                <Card hover className="group h-full">
                  <div className="flex items-start gap-4">
                    <IconBox icon={feature.icon} variant={feature.variant} animate />
                    <div>
                      <h3 className="mb-2 text-xl font-bold text-[var(--dipo-navy)]">{feature.title}</h3>
                      <p className="text-sm text-muted-foreground">{feature.desc}</p>
                      {feature.link && (
                        <Link
                          href={feature.link}
                          className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-[var(--dipo-navy)] transition-all hover:gap-2"
                        >
                          Explore Hub <ArrowRight className="h-4 w-4" />
                        </Link>
                      )}
                    </div>
                  </div>
                </Card>
              )}
            </FadeIn>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="relative mx-auto max-w-7xl px-6 pb-20">
        <FadeIn>
          <div className="relative overflow-hidden rounded-3xl border border-border bg-white px-8 py-16 text-center shadow-sm">
            <div className="absolute -left-20 -top-20 h-64 w-64 rounded-full bg-[var(--dipo-navy)]/5 blur-3xl" />
            <div className="absolute -bottom-16 -right-16 h-48 w-48 rounded-full bg-[var(--dipo-gold)]/10 blur-3xl" />
            <div className="relative mx-auto mb-6 flex justify-center">
              <IconBox icon={Users} variant="gold" size="lg" />
            </div>
            <h2
              className="relative mb-4 text-3xl font-bold text-[var(--dipo-charcoal)] md:text-4xl"
              style={{ fontFamily: 'var(--font-playfair), Georgia, serif' }}
            >
              Start your journey to financial freedom today
            </h2>
            <p className="relative mx-auto mb-8 max-w-xl text-muted-foreground">
              Complete your 5-minute identity verification and begin building your Trust Score across
              Malawi&apos;s financial ecosystem.
            </p>
            <Link href="/auth/signup" className="button-primary relative px-10 py-3.5 text-base group">
              Create Your DIPO Identity
              <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </FadeIn>
      </section>

      {/* Footer */}
      <footer className="relative border-t border-border bg-[var(--dipo-cream-dark)] px-6 py-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 sm:flex-row">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--dipo-navy)] text-xs font-bold text-white">D</div>
            <span className="text-sm text-muted-foreground">
              © 2024 DIPO Malawi. Regulated by Reserve Bank of Malawi.
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
            {['Privacy Policy', 'Terms of Service', 'Regulatory Disclosure'].map((label) => (
              <Link key={label} href="#" className="transition-colors hover:text-[var(--dipo-navy)]">{label}</Link>
            ))}
            <Link href="/dashboard/help" className="transition-colors hover:text-[var(--dipo-navy)]">Contact Support</Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
