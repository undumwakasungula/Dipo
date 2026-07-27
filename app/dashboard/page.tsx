'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/lib/auth-context'
import { db } from '@/lib/firebase'
import { doc, onSnapshot, collection, query, where, orderBy, limit, getDocs } from 'firebase/firestore'
import {
  Wallet,
  ArrowDownLeft,
  ArrowUpRight,
  Download,
  GraduationCap,
  Store,
  Plus,
  TrendingUp,
  Sparkles,
  ShieldCheck,
  Building2,
  User,
} from 'lucide-react'
import { TrustGauge } from '@/components/dashboard/trust-gauge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { FadeIn } from '@/components/ui/motion'
import { AnimatedProgress } from '@/components/ui/animated-chart'
import { DipoLineChart, DipoPieChart } from '@/components/ui/dipo-charts'

interface Transaction {
  id: string
  type: string
  amount: number
  description: string
  createdAt: Date
  reference?: string
}

interface SavingsGoal {
  id: string
  name: string
  targetAmount: number
  currentAmount: number
  dueDate?: Date
}

function getTier(score: number): string {
  if (score >= 800) return 'Platinum Tier'
  if (score >= 600) return 'Gold Tier'
  if (score >= 400) return 'Silver Tier'
  return 'Bronze Tier'
}

export default function DashboardPage() {
  const { user, userProfile } = useAuth()
  const router = useRouter()
  const [walletData, setWalletData] = useState<{ balance?: number } | null>(null)
  const [trustScore, setTrustScore] = useState<{ score?: number; explanation?: string } | null>(null)
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [goals, setGoals] = useState<SavingsGoal[]>([])

  useEffect(() => {
    if (!user || !userProfile) return

    // Redirect non-customers to their appropriate dashboards
    if (userProfile.role === 'admin') {
      router.push('/dashboard/admin-dashboard')
      return
    }
    if (userProfile.role === 'loan_officer') {
      router.push('/dashboard/loan-officer')
      return
    }
    if (userProfile.role === 'field_agent') {
      router.push('/dashboard/field-agent')
      return
    }
    if (userProfile.role === 'customer_support' || userProfile.role === 'auditor' || userProfile.role === 'staff') {
      router.push('/dashboard/staff')
      return
    }

    // Only customers proceed to the customer dashboard

    const walletRef = doc(db, 'wallets', user.uid)
    const unsubWallet = onSnapshot(walletRef, (snap) => {
      if (snap.exists()) setWalletData(snap.data())
    })

    const scoreRef = doc(db, 'trust_scores', user.uid)
    const unsubScore = onSnapshot(scoreRef, (snap) => {
      if (snap.exists()) setTrustScore(snap.data())
    })

    const loadTransactions = async () => {
      try {
        const q = query(
          collection(db, 'transactions'),
          where('userId', '==', user.uid),
          orderBy('createdAt', 'desc'),
          limit(3)
        )
        const snap = await getDocs(q)
        setTransactions(
          snap.docs.map((d) => ({
            id: d.id,
            ...d.data(),
            createdAt: d.data().createdAt?.toDate() || new Date(),
          })) as Transaction[]
        )
      } catch {
        // Fallback demo transactions when none exist
        setTransactions([
          { id: '1', type: 'deposit', amount: 25000, description: 'VSLA Monthly Share', createdAt: new Date('2024-05-12'), reference: 'TXN-001' },
          { id: '2', type: 'payment', amount: 15400, description: 'Mera Gas Station', createdAt: new Date('2024-05-10'), reference: 'TXN-002' },
          { id: '3', type: 'bonus', amount: 2150, description: 'Interest Earned', createdAt: new Date('2024-05-01'), reference: 'TXN-003' },
        ])
      }
    }

    const loadGoals = async () => {
      try {
        const q = query(collection(db, 'savings_goals'), where('userId', '==', user.uid), limit(2))
        const snap = await getDocs(q)
        const loaded = snap.docs.map((d) => ({
          id: d.id,
          name: d.data().name,
          targetAmount: d.data().targetAmount,
          currentAmount: d.data().currentAmount || 0,
          dueDate: d.data().dueDate?.toDate(),
        }))
        if (loaded.length === 0) {
          setGoals([
            { id: '1', name: 'School Fees', targetAmount: 200000, currentAmount: 150000 },
            { id: '2', name: 'Business Expansion', targetAmount: 1500000, currentAmount: 450000 },
          ])
        } else {
          setGoals(loaded)
        }
      } catch {
        setGoals([
          { id: '1', name: 'School Fees', targetAmount: 200000, currentAmount: 150000 },
          { id: '2', name: 'Business Expansion', targetAmount: 1500000, currentAmount: 450000 },
        ])
      }
    }

    loadTransactions()
    loadGoals()

    return () => {
      unsubWallet()
      unsubScore()
    }
  }, [user])

  const balance = walletData?.balance ?? 450200
  const score = trustScore?.score ?? userProfile?.trustScore ?? 84
  const tier = getTier(score)
  const aiInsight =
    trustScore?.explanation ||
    'Your score improved because of consistent savings habits and three consecutive months of on-time VSLA contributions.'

  const activityTrend = [
    { name: 'Jan', value: 240000 },
    { name: 'Feb', value: 285000 },
    { name: 'Mar', value: 320000 },
    { name: 'Apr', value: 310000 },
    { name: 'May', value: 368000 },
    { name: 'Jun', value: 450200 },
  ]

  const savingsMix = [
    { name: 'Savings', value: 58 },
    { name: 'Loans', value: 24 },
    { name: 'Pensions', value: 18 },
  ]

  const txIcon = (type: string) => {
    if (type === 'deposit') return <ArrowDownLeft className="h-4 w-4 text-dipo-green" />
    if (type === 'payment') return <ArrowUpRight className="h-4 w-4 text-red-500" />
    return <Download className="h-4 w-4 text-dipo-green" />
  }

  const goalIcon = (name: string) => {
    if (name.toLowerCase().includes('school')) return <GraduationCap className="h-4 w-4" />
    return <Store className="h-4 w-4" />
  }

  return (
    <div className="space-y-8">
      <FadeIn>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="dipo-section-label mb-1">Welcome back</p>
            <h1 className="text-2xl font-bold text-dipo-navy">
              {userProfile?.fullName?.split(' ')[0] || 'Member'}
            </h1>
            <p className="text-sm text-muted-foreground">
              {userProfile?.dipoId ? `DIPO ID: ${userProfile.dipoId}` : 'Your financial dashboard'}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="navy" className="flex items-center gap-1">
              <User className="h-3 w-3" /> Customer
            </Badge>
            <Badge variant="green" className="flex items-center gap-1">
              <Sparkles className="h-3 w-3" /> Verified Member
            </Badge>
          </div>
        </div>
      </FadeIn>

      {/* Top Row */}
      <div className="grid gap-6 lg:grid-cols-2">
        <FadeIn delay={100}>
          <Card hover className="overflow-hidden border border-amber-200/70 bg-linear-to-br from-amber-50 via-white to-orange-50 shadow-sm">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
              <div className="relative flex h-32 w-32 shrink-0 items-center justify-center rounded-2xl bg-linear-to-br from-dipo-gold/20 via-amber-100 to-white p-2">
                <Image
                  src="/a-rising-trust-score-g.svg"
                  alt="Trust score illustration"
                  width={120}
                  height={120}
                  className="h-full w-full object-contain"
                />
              </div>
              <div className="flex-1">
                <div className="mb-2 flex items-center gap-2">
                  <Badge variant="gold" className="rounded-full px-2.5 py-1 text-[11px] font-semibold">
                    Smart Trust
                  </Badge>
                </div>
                <CardTitle className="mb-1 text-lg">Your Trust Score</CardTitle>
                <p className="mb-3 text-sm text-muted-foreground">
                  You are in the <span className="font-semibold text-dipo-gold">{tier}</span>.
                  Keep building to unlock Platinum benefits.
                </p>
                <div className="rounded-xl border border-dipo-gold/20 bg-white/80 p-3 shadow-sm">
                  <p className="mb-1 flex items-center gap-1 text-xs font-semibold text-dipo-gold">
                    <Sparkles className="h-3 w-3" /> AI Insights
                  </p>
                  <p className="text-sm text-muted-foreground italic">&ldquo;{aiInsight}&rdquo;</p>
                </div>
              </div>
            </div>
          </Card>
        </FadeIn>

        <FadeIn delay={200}>
          <Card hover className="relative overflow-hidden border border-amber-200/70 bg-[linear-gradient(135deg,#fffdf8_0%,#fff4d8_45%,#f7f1e2_100%)] shadow-[0_16px_40px_-18px_rgba(0,0,0,0.22)]">
            <div className="absolute -right-6 -top-6 h-28 w-28 rounded-full bg-dipo-gold/15 blur-2xl" />
            <div className="absolute -bottom-5 -left-5 h-24 w-24 rounded-full bg-dipo-green/10 blur-2xl" />
            <div className="relative flex flex-col gap-5 lg:flex-row lg:items-center">
              <div className="flex-1">
                <div className="mb-4 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium uppercase tracking-[0.24em] text-dipo-navy/70">Total Wallet Balance</p>
                    <div className="mt-2 inline-flex items-center gap-2 rounded-full border border-amber-200 bg-white/80 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-dipo-navy/70">
                      <Sparkles className="h-3 w-3 text-dipo-gold" /> Available now
                    </div>
                  </div>
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-amber-200 bg-white/80 shadow-sm">
                    <Wallet className="h-5 w-5 text-dipo-gold" />
                  </div>
                </div>

                <p className="dipo-animate-in mb-3 text-4xl font-bold text-dipo-navy">MWK {balance.toLocaleString()}.00</p>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="inline-flex items-center gap-2 rounded-full bg-white/90 px-3 py-1 text-sm text-dipo-navy shadow-sm">
                    <TrendingUp className="h-3 w-3 text-dipo-green" /> +12% vs last month
                  </div>
                  <div className="rounded-full border border-dipo-green/20 bg-dipo-green/10 px-2.5 py-1 text-xs font-semibold text-dipo-green">
                    Safe • Fast
                  </div>
                </div>

                <div className="mt-6 flex gap-3">
                  <Link href="/dashboard/deposit" className="flex flex-1 items-center justify-center rounded-xl bg-dipo-green py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:opacity-90">
                    + Deposit
                  </Link>
                  <Link href="/dashboard/wallet" className="flex flex-1 items-center justify-center gap-1 rounded-xl border border-amber-200 bg-white/80 py-2.5 text-sm font-semibold text-dipo-navy transition-all hover:bg-white">
                    › Transfer
                  </Link>
                </div>
              </div>

              <div className="relative flex w-full max-w-45 items-center justify-center rounded-[24px] border border-amber-200/70 bg-white/80 p-3 shadow-sm lg:ml-auto">
                <div className="absolute inset-0 rounded-[24px] bg-[radial-gradient(circle_at_top,rgba(255,197,84,0.24),transparent_70%)]" />
                <div className="relative h-36 w-36">
                  <Image
                    src="/a-modern-digital-wallet.png"
                    alt="Digital wallet illustration"
                    width={150}
                    height={150}
                    className="h-full w-full object-contain"
                  />
                </div>
              </div>
            </div>
          </Card>
        </FadeIn>
      </div>

      {/* Insight Row */}
      <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <FadeIn delay={300}>
          <Card hover className="h-full">
            <CardHeader className="flex flex-row items-center justify-between mb-0">
              <div>
                <CardTitle>Activity Trend</CardTitle>
                <p className="text-sm text-muted-foreground">Your wallet movement over the last 6 months</p>
              </div>
              <Badge variant="gold" className="rounded-full px-2.5 py-1 text-[11px] font-semibold">
                Growing
              </Badge>
            </CardHeader>
            <CardContent className="mt-4">
              <DipoLineChart data={activityTrend} color="#c28b12" />
            </CardContent>
          </Card>
        </FadeIn>

        <FadeIn delay={350}>
          <Card hover className="h-full">
            <CardHeader className="mb-0">
              <CardTitle>Money Allocation</CardTitle>
              <p className="text-sm text-muted-foreground">How your balance is currently distributed</p>
            </CardHeader>
            <CardContent className="mt-2">
              <DipoPieChart data={savingsMix} />
              <div className="mt-2 flex flex-wrap gap-2 text-xs text-muted-foreground">
                {savingsMix.map((slice) => (
                  <span key={slice.name} className="rounded-full bg-dipo-cream-dark px-2.5 py-1">
                    {slice.name}: {slice.value}%
                  </span>
                ))}
              </div>
            </CardContent>
          </Card>
        </FadeIn>
      </div>

      {/* Bottom Row */}
      <div className="grid gap-6 lg:grid-cols-2">
        <FadeIn delay={400}>
          <Card hover>
            <CardHeader className="flex flex-row items-center justify-between mb-0">
              <CardTitle>Recent Transactions</CardTitle>
              <Link href="/dashboard/wallet" className="text-sm font-semibold text-dipo-navy transition-colors hover:underline">
                View All
              </Link>
            </CardHeader>
            <CardContent className="mt-4 space-y-3">
              {transactions.map((tx, i) => (
                <div
                  key={tx.id}
                  className="flex items-center justify-between rounded-xl border border-border p-4 transition-all duration-300 hover:border-dipo-navy/20 hover:bg-dipo-cream-dark/50 hover:shadow-sm"
                  style={{ animationDelay: `${i * 80}ms` }}
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-dipo-cream-dark transition-transform hover:scale-110">
                      {txIcon(tx.type)}
                    </div>
                  <div>
                    <p className="text-sm font-semibold">{tx.description}</p>
                    <p className="text-xs text-muted-foreground">
                      {tx.createdAt.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                      {' · '}{tx.type.charAt(0).toUpperCase() + tx.type.slice(1)}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className={`text-sm font-bold ${tx.type === 'payment' ? 'text-red-600' : 'text-dipo-green'}`}>
                    {tx.type === 'payment' ? '-' : '+'}{tx.amount.toLocaleString()} MWK
                  </p>
                  {tx.reference && (
                    <p className="text-xs text-muted-foreground">{tx.reference}</p>
                  )}
                </div>
              </div>
            ))}
            </CardContent>
          </Card>
        </FadeIn>

        <div className="space-y-4">
          <FadeIn delay={500}>
            <Card hover>
              <CardHeader className="flex flex-row items-center justify-between mb-0">
                <CardTitle>Savings Goals</CardTitle>
                <Link href="/dashboard/savings-goals" className="flex h-8 w-8 items-center justify-center rounded-full bg-dipo-navy text-white transition-transform hover:scale-110 hover:opacity-90">
                  <Plus className="h-4 w-4" />
                </Link>
              </CardHeader>
              <CardContent className="mt-4 space-y-4">
                {goals.map((goal, i) => {
                  const pct = Math.min(Math.round((goal.currentAmount / goal.targetAmount) * 100), 100)
                  return (
                    <div key={goal.id}>
                      <div className="mb-2 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-dipo-cream-dark text-dipo-navy">
                            {goalIcon(goal.name)}
                          </div>
                          <span className="text-sm font-semibold">{goal.name}</span>
                        </div>
                        <span className="text-xs text-muted-foreground">{pct}%</span>
                      </div>
                      <AnimatedProgress
                        value={pct}
                        delay={i * 200}
                        barClassName={i === 0 ? 'bg-dipo-navy' : 'bg-dipo-green'}
                      />
                      <p className="mt-1 text-xs text-muted-foreground">
                        MWK {goal.currentAmount.toLocaleString()} / {goal.targetAmount.toLocaleString()}
                        {i === 0 ? ' · 2 months left' : ' · Ongoing'}
                      </p>
                    </div>
                  )
                })}
              </CardContent>
            </Card>
          </FadeIn>

          <FadeIn delay={600}>
            <div className="space-y-3">
              <div className="group relative overflow-hidden rounded-2xl bg-linear-to-br from-dipo-navy to-dipo-green p-6 text-white transition-transform duration-300 hover:scale-[1.01]">
                <div className="dipo-shimmer absolute inset-0 opacity-10" />
                <div className="relative z-10">
                  <Badge variant="gold" className="mb-2">DIPO Progress</Badge>
                  <p className="font-bold text-lg mb-1">Tier 4 Verification Available Soon</p>
                  <Link href="/dashboard/kyc" className="inline-flex items-center gap-1 text-sm opacity-90 transition-all hover:gap-2 hover:opacity-100">
                    Learn More →
                  </Link>
                </div>
                <div className="absolute right-0 bottom-0 h-24 w-24 rounded-full bg-white/10 translate-x-4 translate-y-4 transition-transform group-hover:scale-110" />
              </div>

              <Link href="/dashboard/ussd" className="group block overflow-hidden rounded-2xl border border-amber-200 bg-[linear-gradient(135deg,#fff9e8_0%,#fef3c7_45%,#f8e6b8_100%)] p-5 shadow-sm transition-transform duration-300 hover:scale-[1.01]">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <Badge variant="gold" className="mb-2 rounded-full px-2.5 py-1 text-[11px] font-semibold">USSD Banking</Badge>
                    <p className="font-bold text-lg text-dipo-navy">Banking without a smartphone</p>
                    <p className="mt-1 text-sm text-dipo-navy/80">Dial *555# for loans, savings, payments, profile, and support.</p>
                  </div>
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-white text-dipo-gold shadow-sm">
                    <Sparkles className="h-5 w-5" />
                  </div>
                </div>
              </Link>
            </div>
          </FadeIn>
        </div>
      </div>
    </div>
  )
}
