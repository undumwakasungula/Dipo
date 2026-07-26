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
} from 'lucide-react'
import { TrustGauge } from '@/components/dashboard/trust-gauge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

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
    if (type === 'deposit') return <ArrowDownLeft className="h-4 w-4 text-[var(--dipo-green)]" />
    if (type === 'payment') return <ArrowUpRight className="h-4 w-4 text-red-500" />
    return <Download className="h-4 w-4 text-[var(--dipo-green)]" />
  }

  const goalIcon = (name: string) => {
    if (name.toLowerCase().includes('school')) return <GraduationCap className="h-4 w-4" />
    return <Store className="h-4 w-4" />
  }

  return (
    <div className="space-y-8">
      {/* Top Row */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Trust Score */}
        <Card>
          <div className="flex items-start gap-6">
            <TrustGauge score={score} maxScore={100} size="md" riskLevel="Low Risk" />
            <div className="flex-1">
              <CardTitle className="text-lg mb-1">Your Trust Score</CardTitle>
              <p className="text-sm text-muted-foreground mb-3">
                You are in the <span className="font-semibold text-[var(--dipo-gold)]">{tier}</span>.
                Keep building to unlock Platinum benefits.
              </p>
              <div className="rounded-xl border-l-4 border-[var(--dipo-green)] bg-[var(--dipo-green-light)] p-3">
                <p className="text-xs font-semibold text-[var(--dipo-green)] mb-1">AI Insights</p>
                <p className="text-sm text-muted-foreground italic">&ldquo;{aiInsight}&rdquo;</p>
              </div>
            </div>
          </div>
        </Card>

        {/* Wallet Balance */}
        <Card variant="navy" className="flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm font-medium opacity-80 uppercase tracking-widest">Total Wallet Balance</p>
              <Wallet className="h-5 w-5 opacity-70" />
            </div>
            <p className="text-4xl font-bold mb-1">MWK {balance.toLocaleString()}.00</p>
            <p className="text-sm opacity-70 flex items-center gap-1">
              <TrendingUp className="h-3 w-3" /> +12% vs last month
            </p>
          </div>
          <div className="mt-6 flex gap-3">
            <Link href="/dashboard/deposit" className="button-green flex-1 text-center py-2.5">
              + Deposit
            </Link>
            <Link href="/dashboard/wallet" className="flex-1 rounded-xl bg-white/20 py-2.5 text-center text-sm font-semibold hover:bg-white/30 transition-colors">
              › Transfer
            </Link>
          </div>
        </Card>
      </div>

      {/* Bottom Row */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recent Transactions */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between mb-0">
            <CardTitle>Recent Transactions</CardTitle>
            <Link href="/dashboard/wallet" className="text-sm font-semibold text-[var(--dipo-navy)] hover:underline">
              View All
            </Link>
          </CardHeader>
          <CardContent className="mt-4 space-y-3">
            {transactions.map((tx) => (
              <div key={tx.id} className="flex items-center justify-between rounded-xl border border-border p-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--dipo-cream-dark)]">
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
                  <p className={`text-sm font-bold ${tx.type === 'payment' ? 'text-red-600' : 'text-[var(--dipo-green)]'}`}>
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

        {/* Savings Goals + Promo */}
        <div className="space-y-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between mb-0">
              <CardTitle>Savings Goals</CardTitle>
              <Link href="/dashboard/savings-goals" className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--dipo-navy)] text-white hover:opacity-90">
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
                        <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--dipo-cream-dark)] text-[var(--dipo-navy)]">
                          {goalIcon(goal.name)}
                        </div>
                        <span className="text-sm font-semibold">{goal.name}</span>
                      </div>
                      <span className="text-xs text-muted-foreground">{pct}%</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-muted">
                      <div
                        className={`h-full rounded-full transition-all ${i === 0 ? 'bg-[var(--dipo-navy)]' : 'bg-[var(--dipo-green)]'}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">
                      MWK {goal.currentAmount.toLocaleString()} / {goal.targetAmount.toLocaleString()}
                      {i === 0 ? ' · 2 months left' : ' · Ongoing'}
                    </p>
                  </div>
                )
              })}
            </CardContent>
          </Card>

          {/* Promo Banner */}
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[var(--dipo-navy)] to-[var(--dipo-green)] p-6 text-white">
            <div className="relative z-10">
              <Badge variant="gold" className="mb-2">DIPO Progress</Badge>
              <p className="font-bold text-lg mb-1">Tier 4 Verification Available Soon</p>
              <Link href="/dashboard/kyc" className="text-sm underline opacity-90 hover:opacity-100">
                Learn More →
              </Link>
            </div>
            <div className="absolute right-0 bottom-0 h-24 w-24 rounded-full bg-white/10 translate-x-4 translate-y-4" />
          </div>
        </div>
      </div>
    </div>
  )
}
