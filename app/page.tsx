'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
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
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { FadeIn } from '@/components/ui/motion'
import { IconBox } from '@/components/ui/icon-box'
import { AnimatedBars } from '@/components/ui/animated-chart'
import { HeroBackground, PartnerLogo, TrustShieldIllustration } from '@/components/illustrations/decorations'
import Logo from '@/components/ui/logo'
import HeroShowcase from '@/components/ui/hero-showcase'

const FEATURES = [
  {
    title: "The 'One Identity' Protocol",
    desc: 'One DIPO ID connects your mobile money history, savings group contributions, and utility payments into a single trusted financial profile.',
    imageSrc: '/a-unified-di.svg',
    eyebrow: 'Identity layer',
    chip: 'One ID',
    points: ['Airtel Money history', 'Savings group activity', 'Utility verification'],
    accent: 'from-[#0f2b4d] via-[#163a66] to-[#d9b95b]',
    panelClass: 'bg-[#f4f7fb]',
    textClass: 'text-[#0f2b4d]',
  },
  {
    title: 'AI-Driven Trust',
    desc: 'Our AI engine continuously evaluates savings consistency, repayment history, and identity verification to generate your Trust Score.',
    imageSrc: '/a-rising-trust-score-g.svg',
    eyebrow: 'Smart intelligence',
    chip: 'Live scoring',
    points: ['Behavioral insights', 'Adaptive risk signals', 'Real-time score updates'],
    accent: 'from-[#d9b95b] via-[#f5e3a9] to-[#fff9e8]',
    panelClass: 'bg-[#fff9e8]',
    textClass: 'text-[#8c6620]',
  },
  {
    title: 'Marketplace',
    desc: 'Access fertilizer loans, SME capital, and salary advances tailored to your Trust Score and local needs.',
    imageSrc: '/a-loan-mark.png',
    eyebrow: 'Opportunity hub',
    chip: 'Open access',
    points: ['Tailored financial offers', 'Fast onboarding', 'Local-first lending'],
    accent: 'from-[#26453a] via-[#3d6c5d] to-[#b7d8c8]',
    panelClass: 'bg-[#f5fbf7]',
    textClass: 'text-[#26453a]',
    link: '/dashboard/loan-marketplace',
  },
  {
    title: 'Regulated & Secure',
    desc: 'Regulated by the Reserve Bank of Malawi with layered protections that keep every identity document and transaction secure.',
    imageSrc: '/regulated-a.png',
    eyebrow: 'Trusted infrastructure',
    chip: 'Secure by design',
    points: ['Encrypted transactions', 'Compliance-first controls', 'Protected identity records'],
    accent: 'from-[#1f5d4a] via-[#2f7f5d] to-[#96d2b4]',
    panelClass: 'bg-[#f4fcf7]',
    textClass: 'text-[#1f5d4a]',
  },
]

export default function HomePage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const [activeFeatureIndex, setActiveFeatureIndex] = useState(0)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  useEffect(() => {
    if (!loading && user) {
      router.push('/dashboard')
    }
  }, [user, loading, router])

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveFeatureIndex((current) => (current + 1) % FEATURES.length)
    }, 5000)

    return () => window.clearInterval(timer)
  }, [])

  const activeFeature = FEATURES[activeFeatureIndex]
  const isReversed = activeFeatureIndex % 2 === 1

  const goToPrevious = () => {
    setActiveFeatureIndex((current) => (current - 1 + FEATURES.length) % FEATURES.length)
  }

  const goToNext = () => {
    setActiveFeatureIndex((current) => (current + 1) % FEATURES.length)
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-dipo-cream">
      <HeroBackground />

      {/* Navbar */}
      <nav className="sticky top-0 z-50 border-b border-border bg-dipo-cream/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6">
          <Link href="/" className="group flex items-center gap-2">
            <Logo href={undefined} className="gap-2" />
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
                className={`text-sm font-medium transition-colors hover:text-dipo-navy ${active ? 'font-semibold text-dipo-navy underline underline-offset-4' : 'text-muted-foreground'}`}
              >
                {label}
              </Link>
            ))}
          </div>
          <div className="flex items-center gap-3">
            <Link href="/auth/login" className="hidden text-sm font-medium text-muted-foreground transition-colors hover:text-dipo-navy sm:inline-flex">
              Sign In
            </Link>
            <Link href="/auth/signup" className="button-gold hidden sm:inline-flex">
              Join DIPO
            </Link>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((open) => !open)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-white text-dipo-navy md:hidden"
              aria-label="Toggle menu"
            >
              <span className="text-lg font-semibold">☰</span>
            </button>
          </div>
        </div>
        {mobileMenuOpen && (
          <div className="border-t border-border bg-dipo-cream/95 px-4 py-4 md:hidden">
            <div className="flex flex-col gap-3">
              {[
                { href: '/', label: 'Landing', active: true },
                { href: '/dashboard/loan-marketplace', label: 'Marketplace' },
                { href: '/dashboard/trust-score', label: 'Trust Hub' },
              ].map(({ href, label, active }) => (
                <Link
                  key={href}
                  href={href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`rounded-lg px-3 py-2 text-sm font-medium ${active ? 'bg-white text-dipo-navy' : 'text-muted-foreground'}`}
                >
                  {label}
                </Link>
              ))}
              <Link href="/auth/login" onClick={() => setMobileMenuOpen(false)} className="button-outline w-full justify-center">
                Sign In
              </Link>
              <Link href="/auth/signup" onClick={() => setMobileMenuOpen(false)} className="button-gold w-full justify-center">
                Join DIPO
              </Link>
            </div>
          </div>
        )}
      </nav>

      {/* Hero */}
      <section className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-6 lg:py-24">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <FadeIn direction="up" delay={0}>
            <div className="space-y-8">
              <Badge variant="gold" className="dipo-animate-in">
                <Globe className="mr-1.5 h-3 w-3" /> Now Live in Malawi
              </Badge>
              <h1
                className="text-4xl font-bold leading-tight text-(--dipo-charcoal) md:text-5xl lg:text-6xl"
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
                    <Icon className="h-4 w-4 text-dipo-gold" />
                    <span>{label}</span>
                  </div>
                ))}
              </div>
            </div>
          </FadeIn>

          <FadeIn direction="left" delay={200}>
            <HeroShowcase />
          </FadeIn>
        </div>
      </section>

      {/* Partners */}
      <section className="relative border-y border-border bg-white/80 py-12 backdrop-blur-sm">
        <div className="mx-auto max-w-7xl px-4 text-center sm:px-6">
          <FadeIn>
            <p className="dipo-section-label mb-8">Trusted by Leading Malawian Institutions</p>
            <div className="flex flex-wrap items-center justify-center gap-5 md:gap-8">
              {[
                { name: 'Airtel Money', src: '/partners/airtel.png' },
                { name: 'Mpamba', src: '/partners/mpamba.png' },
                { name: 'National Bank', src: '/partners/nationalbank.png' },
                { name: 'FDH Bank', src: '/partners/fdh bank.png' },
              ].map((partner, i) => (
                <FadeIn key={partner.name} delay={i * 100}>
                  <div className="flex h-24 w-32 items-center justify-center rounded-2xl border border-border bg-white/90 p-3 shadow-sm transition-transform duration-300 hover:-translate-y-1 hover:shadow-md">
                    <img src={partner.src} alt={partner.name} className="max-h-full max-w-full object-contain" />
                  </div>
                </FadeIn>
              ))}
            </div>
          </FadeIn>
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-20">
        <FadeIn>
          <h2
            className="mb-4 text-center text-3xl font-bold text-(--dipo-charcoal) md:text-4xl"
            style={{ fontFamily: 'var(--font-playfair), Georgia, serif' }}
          >
            Modern Infrastructure for Malawian Finance
          </h2>
          <p className="mx-auto mb-12 max-w-2xl text-center text-muted-foreground">
            One registration. One identity. One Trust Score. Many financial opportunities.
          </p>
        </FadeIn>
        <div className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="text-sm font-semibold uppercase tracking-[0.28em] text-dipo-navy/80">
              Featured capability • {activeFeatureIndex + 1}/{FEATURES.length}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={goToPrevious}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-border bg-white text-dipo-navy shadow-sm transition hover:-translate-y-0.5"
                aria-label="Previous feature"
              >
                ←
              </button>
              <button
                type="button"
                onClick={goToNext}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-border bg-white text-dipo-navy shadow-sm transition hover:-translate-y-0.5"
                aria-label="Next feature"
              >
                →
              </button>
            </div>
          </div>

          <FadeIn key={activeFeature.title} delay={120}>
            <div className="overflow-hidden rounded-md border border-border/70 bg-white/90 shadow-[0_20px_70px_rgba(15,43,77,0.08)]">
              <div className="grid lg:grid-cols-2">
                <div className={`relative overflow-hidden p-6 sm:p-8 lg:p-10 ${isReversed ? 'lg:order-2' : ''}`}>
                  <div className={`absolute inset-0 bg-linear-to-br ${activeFeature.accent}`} />
                  <div className={`absolute inset-0 ${activeFeature.panelClass}`} />
                  <div className="relative flex h-full min-h-65 items-center justify-center rounded-[24px] border border-white/60 bg-white/70 p-4 backdrop-blur-sm">
                    <Image
                      src={activeFeature.imageSrc}
                      alt={activeFeature.title}
                      width={720}
                      height={560}
                      className="h-full max-h-70 w-full object-contain"
                    />
                  </div>
                </div>

                <div className={`flex flex-col justify-center p-6 sm:p-8 lg:p-10 ${isReversed ? 'lg:order-1' : ''}`}>
                  <div className="mb-4 flex items-center gap-3">
                    <span className={`rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.24em] ${activeFeature.textClass} bg-white/80`}>
                      {activeFeature.eyebrow}
                    </span>
                    <span className="rounded-full border border-dipo-navy/10 bg-dipo-cream-dark px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.24em] text-dipo-navy">
                      {activeFeature.chip}
                    </span>
                  </div>
                  <h3 className="mb-3 text-2xl font-semibold text-dipo-navy">{activeFeature.title}</h3>
                  <p className="max-w-xl text-sm leading-7 text-muted-foreground">{activeFeature.desc}</p>

                  <div className="mt-6 grid gap-3 sm:grid-cols-2">
                    {activeFeature.points.map((point) => (
                      <div key={point} className="flex items-center gap-2 rounded-2xl border border-border/70 bg-dipo-cream-dark/70 px-3 py-3 text-sm text-muted-foreground">
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-dipo-green" />
                        <span>{point}</span>
                      </div>
                    ))}
                  </div>

                  {activeFeature.link && (
                    <Link
                      href={activeFeature.link}
                      className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-dipo-navy transition-all hover:gap-3"
                    >
                      Explore the hub <ArrowRight className="h-4 w-4" />
                    </Link>
                  )}
                </div>
              </div>
            </div>
          </FadeIn>

          <div className="flex justify-center gap-2">
            {FEATURES.map((feature, index) => (
              <button
                key={feature.title}
                type="button"
                onClick={() => setActiveFeatureIndex(index)}
                className={`h-2.5 rounded-full transition-all ${index === activeFeatureIndex ? 'w-8 bg-dipo-navy' : 'w-2.5 bg-dipo-navy/25'}`}
                aria-label={`Go to ${feature.title}`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className=" relative border-y border-border bg-dipo-navy/70 py-12 backdrop-blur-sm">
        <div className="relative mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:pb-20">
            <FadeIn>
              <div className="relative overflow-hidden rounded-md border border-border/70 bg-white/80 shadow-[0_24px_80px_rgba(15,43,77,0.1)] pt-16">
                <div className="absolute inset-0 bg-linear-to-br from-dipo-navy/10 via-white to-dipo-gold/10" />
          
                <div className="absolute -bottom-16 -right-16 h-48 w-48 rounded-full bg-dipo-gold/10 blur-3xl" />
                <div className="grid items-center gap-10 p-8 md:p-10 lg:grid-cols-[1.1fr_0.9fr] lg:p-12">
                  <div className="relative z-10 text-center lg:text-left">
                    <div className="mb-5 inline-flex items-center rounded-full border border-dipo-navy/10 bg-dipo-cream-dark px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.24em] text-dipo-navy">
                      Join the movement
                    </div>
                    <h2
                      className="mb-4 text-3xl font-bold text-dipo-charcoal md:text-4xl"
                      style={{ fontFamily: 'var(--font-playfair), Georgia, serif' }}
                    >
                      Start your journey to financial freedom today
                    </h2>
                    <p className="mx-auto mb-8 max-w-xl text-sm leading-7 text-muted-foreground lg:mx-0">
                      Complete your 5-minute identity verification and begin building your Trust Score across
                      Malawi&apos;s financial ecosystem.
                    </p>
                    <Link href="/auth/signup" className="button-primary relative inline-flex items-center gap-2 px-10 py-3.5 text-base group">
                      Create Your DIPO Identity
                      <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
                    </Link>
                  </div>

                  <div className="relative z-10">
                    <div className="overflow-hidden rounded-[24px] border border-white/70 bg-white/80 p-3 shadow-lg backdrop-blur-sm">
                      <Image
                        src="/a-happy-malawian-marke.svg"
                        alt="Happy Malawian market illustration"
                        width={720}
                        height={560}
                        className="h-full w-full rounded-[18px] object-cover"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </FadeIn>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative border-t border-border bg-dipo-cream-dark px-4 py-8 sm:px-6">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 sm:flex-row">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-dipo-navy text-xs font-bold text-white">D</div>
            <span className="text-sm text-muted-foreground">
              © {new Date().getFullYear()} DIPO Malawi. Regulated by Reserve Bank of Malawi.
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
            {['Privacy Policy', 'Terms of Service', 'Regulatory Disclosure'].map((label) => (
              <Link key={label} href="#" className="transition-colors hover:text-dipo-navy">{label}</Link>
            ))}
            <Link href="/dashboard/help" className="transition-colors hover:text-dipo-navy">Contact Support</Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
