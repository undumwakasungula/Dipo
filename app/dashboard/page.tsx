'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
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
} from 'lucide-react'
import { TrustGauge } from '@/components/dashboard/trust-gauge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { FadeIn } from '@/components/ui/motion'
import { AnimatedProgress } from '@/components/ui/animated-chart'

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
  const [walletData, setWalletData] = useState<{ balance?: number } | null>(null)
  const [trustScore, setTrustScore] = useState<{ score?: number; explanation?: string } | null>(null)
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [goals, setGoals] = useState<SavingsGoal[]>([])

  useEffect(() => {
    if (!user) return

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
          <Badge variant="green" className="flex items-center gap-1">
            <Sparkles className="h-3 w-3" /> Verified Member
          </Badge>
        </div>
      </FadeIn>

      {/* Top Row */}
      <div className="grid gap-6 lg:grid-cols-2">
        <FadeIn delay={100}>
          <Card hover>
            <div className="flex items-start gap-6">
              <TrustGauge score={score} maxScore={100} size="md" riskLevel="Low Risk" />
              <div className="flex-1">
                <CardTitle className="text-lg mb-1">Your Trust Score</CardTitle>
                <p className="text-sm text-muted-foreground mb-3">
                  You are in the <span className="font-semibold text-dipo-gold">{tier}</span>.
                  Keep building to unlock Platinum benefits.
                </p>
                <div className="rounded-xl border-l-4 border-dipo-green bg-dipo-green-light p-3">
                  <p className="text-xs font-semibold text-dipo-green mb-1 flex items-center gap-1">
                    <Sparkles className="h-3 w-3" /> AI Insights
                  </p>
                  <p className="text-sm text-muted-foreground italic">&ldquo;{aiInsight}&rdquo;</p>
                </div>
              </div>
            </div>
          </Card>
        </FadeIn>

        <FadeIn delay={200}>
          <Card variant="navy" hover className="relative flex flex-col justify-between overflow-hidden">
            <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-white/5 blur-2xl" />
            <div className="relative">
              <div className="flex items-center justify-between mb-4">
                <p className="text-sm font-medium opacity-80 uppercase tracking-widest">Total Wallet Balance</p>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10">
                  <Wallet className="h-5 w-5 opacity-90" />
                </div>
              </div>
              <p className="text-4xl font-bold mb-1 dipo-animate-in">MWK {balance.toLocaleString()}.00</p>
              <p className="text-sm opacity-70 flex items-center gap-1">
                <TrendingUp className="h-3 w-3 text-green-300" /> +12% vs last month
              </p>
            </div>
            <div className="relative mt-6 flex gap-3">
              <Link href="/dashboard/deposit" className="button-green flex-1 text-center py-2.5">
                + Deposit
              </Link>
              <Link href="/dashboard/wallet" className="flex flex-1 items-center justify-center gap-1 rounded-xl bg-white/20 py-2.5 text-sm font-semibold transition-all hover:bg-white/30">
                › Transfer
              </Link>
            </div>
          </Card>
        </FadeIn>
      </div>

      {/* Bottom Row */}
      <div className="grid gap-6 lg:grid-cols-2">
        <FadeIn delay={300}>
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
          <FadeIn delay={400}>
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

          <FadeIn delay={500}>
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
          </FadeIn>
        </div>
      </div>
    </div>
  )
}
