'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/lib/auth-context'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import {
  CheckCircle,
  XCircle,
  AlertCircle,
  TrendingUp,
  Search,
  Sparkles,
  ExternalLink,
  Plus,
  ShieldCheck,
} from 'lucide-react'
import { db } from '@/lib/firebase'
import { collection, query, where, getDocs, updateDoc, doc, Timestamp, setDoc } from 'firebase/firestore'
import { generateRepaymentSchedule } from '@/lib/loan-repayment'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { TrustGauge } from '@/components/dashboard/trust-gauge'

interface LoanApplication {
  id: string
  customerId: string
  customerName: string
  customerEmail: string
  loanAmount: number
  loanTerm: number
  loanType: string
  purpose: string
  trustScore?: number
  status: 'submitted' | 'under_review' | 'approved' | 'rejected' | 'cancelled'
  reviewerNotes?: string
  rejectionReason?: string
  createdAt: Date
}

const DEMO_APPLICATIONS: LoanApplication[] = [
  {
    id: 'demo-1', customerId: 'c1', customerName: 'Chimwemwe Banda', customerEmail: 'c@demo.com',
    loanAmount: 450000, loanTerm: 12, loanType: 'personal', purpose: 'Business expansion',
    trustScore: 84, status: 'submitted', createdAt: new Date(),
  },
  {
    id: 'demo-2', customerId: 'c2', customerName: 'Zikani Mwale', customerEmail: 'z@demo.com',
    loanAmount: 280000, loanTerm: 6, loanType: 'agriculture', purpose: 'Fertilizer purchase',
    trustScore: 62, status: 'submitted', createdAt: new Date(),
  },
  {
    id: 'demo-3', customerId: 'c3', customerName: 'Atusaye Nyasulu', customerEmail: 'a@demo.com',
    loanAmount: 750000, loanTerm: 18, loanType: 'business', purpose: 'Equipment purchase',
    trustScore: 91, status: 'submitted', createdAt: new Date(),
  },
]

const DEMO_VERIFICATION_QUEUE = [
  { name: 'T. Mkhize', id: 'DIPO-MW-4421', flag: 'pending_docs' },
  { name: 'G. Kaunda', id: 'DIPO-MW-8832', flag: 'biometric' },
  { name: 'L. Phiri', id: 'DIPO-MW-2290', flag: 'pending_docs' },
  { name: 'M. Banda', id: 'DIPO-MW-7712', flag: 'pending_docs' },
]

const AI_RISK: Record<string, { level: string; variant: 'green' | 'orange' | 'red'; note: string }> = {
  'Chimwemwe Banda': { level: 'LOW', variant: 'green', note: '98% repayment consistency. Recommend approval.' },
  'Zikani Mwale': { level: 'MODERATE', variant: 'orange', note: 'Seasonal income fluctuations. Recommend secondary interview.' },
  'Atusaye Nyasulu': { level: 'LOW', variant: 'green', note: 'Completed verification. Auto-approval eligible.' },
}

export default function LoanOfficerPage() {
  const { userProfile, user } = useAuth()
  const router = useRouter()
  const [applications, setApplications] = useState<LoanApplication[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedApp, setSelectedApp] = useState<LoanApplication | null>(null)
  const [reviewNotes, setReviewNotes] = useState('')
  const [rejectionReason, setRejectionReason] = useState('')
  const [reviewing, setReviewing] = useState(false)

  const loanOfficerRoles = ['loan_officer', 'field_agent', 'admin']

  useEffect(() => {
    if (!userProfile || !loanOfficerRoles.includes(userProfile.role)) {
      router.push('/dashboard')
      return
    }
    loadApplications()
  }, [user, userProfile, router])

  const loadApplications = async () => {
    if (!user) return
    setLoading(true)
    try {
      const q = query(
        collection(db, 'loan_applications'),
        where('status', 'in', ['submitted', 'under_review'])
      )
      const snapshot = await getDocs(q)
      const apps = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate() || new Date(),
      } as LoanApplication))
      setApplications(apps.length > 0 ? apps : DEMO_APPLICATIONS)
    } catch {
      setApplications(DEMO_APPLICATIONS)
    } finally {
      setLoading(false)
    }
  }

  const handleApproveLoan = async () => {
    if (!selectedApp || !user) return
    setReviewing(true)
    try {
      if (!selectedApp.id.startsWith('demo-')) {
        await updateDoc(doc(db, 'loan_applications', selectedApp.id), {
          status: 'approved',
          reviewerNotes: reviewNotes,
          reviewedBy: user.uid,
          reviewedAt: Timestamp.now(),
        })
      }
      toast.success('Loan application approved!')
      setSelectedApp(null)
      loadApplications()
    } catch (error: any) {
      toast.error(error.message || 'Failed to approve')
    } finally {
      setReviewing(false)
    }
  }

  const handleRejectLoan = async () => {
    if (!selectedApp || !rejectionReason.trim()) {
      toast.error('Please provide a rejection reason')
      return
    }
    setReviewing(true)
    try {
      if (!selectedApp.id.startsWith('demo-')) {
        await updateDoc(doc(db, 'loan_applications', selectedApp.id), {
          status: 'rejected',
          rejectionReason,
          reviewerNotes: reviewNotes,
          reviewedBy: user?.uid,
          reviewedAt: Timestamp.now(),
        })
      }
      toast.success('Application rejected')
      setSelectedApp(null)
      loadApplications()
    } catch (error: any) {
      toast.error(error.message || 'Failed to reject')
    } finally {
      setReviewing(false)
    }
  }

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="h-12 w-12 animate-spin rounded-full border-b-2 border-[var(--dipo-navy)]" />
      </div>
    )
  }

  if (!loanOfficerRoles.includes(userProfile?.role as string)) {
    return (
      <div className="py-12 text-center">
        <AlertCircle className="mx-auto mb-4 h-12 w-12 text-muted-foreground" />
        <p className="text-muted-foreground">Access denied. Loan officer role required.</p>
      </div>
    )
  }

  const displayApps = applications.filter(a => a.status === 'submitted' || a.status === 'under_review')

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <h1 className="text-3xl font-bold text-[var(--dipo-navy)]">Portfolio Overview</h1>
            <Badge variant="navy" className="flex items-center gap-1">
              <ShieldCheck className="h-3 w-3" /> Loan Officer
            </Badge>
          </div>
          <p className="text-muted-foreground">Monitoring digital identities and loan health in Malawi.</p>
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input className="dipo-input pl-9 w-72" placeholder="Search DIPO ID or National ID..." />
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        {[
          { label: 'Active Portfolio', value: 'MK 14.2M', trend: '↑ 4%', up: true },
          { label: 'PAR > 30 Days', value: '2.4%', trend: '↑ 0.1%', up: false },
          { label: 'Avg. Trust Score', value: '684', trend: '↑ 12 pts', up: true },
          { label: 'Pending Verifications', value: '28', trend: 'Queue', up: null },
        ].map((kpi) => (
          <Card key={kpi.label}>
            <p className="dipo-section-label mb-2">{kpi.label}</p>
            <p className="text-2xl font-bold text-[var(--dipo-navy)]">{kpi.value}</p>
            {kpi.up !== null && (
              <p className={`mt-1 text-xs font-semibold ${kpi.up ? 'text-[var(--dipo-green)]' : 'text-red-600'}`}>
                {kpi.trend}
              </p>
            )}
            {kpi.up === null && <p className="mt-1 text-xs text-muted-foreground">{kpi.trend}</p>}
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Pending Applications */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-[var(--dipo-navy)]">Pending Loan Applications</h2>
            <button className="text-sm font-semibold text-[var(--dipo-navy)] hover:underline">View All ›</button>
          </div>
          {displayApps.map((app) => {
            const risk = AI_RISK[app.customerName] || { level: 'LOW', variant: 'green' as const, note: 'Standard review recommended.' }
            return (
              <Card
                key={app.id}
                className={`cursor-pointer transition-shadow hover:shadow-md ${selectedApp?.id === app.id ? 'ring-2 ring-[var(--dipo-navy)]' : ''}`}
                onClick={() => setSelectedApp(app)}
              >
                <div className="flex flex-wrap gap-4">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[var(--dipo-navy)] text-lg font-bold text-white">
                    {app.customerName.split(' ').map(n => n[0]).join('')}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <p className="font-bold">{app.customerName}</p>
                        <p className="text-xs text-muted-foreground">DIPO-MW-{app.id.slice(-4).toUpperCase()}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-[var(--dipo-navy)]">MK {app.loanAmount.toLocaleString()}</p>
                        <p className="text-xs text-muted-foreground">{app.purpose}</p>
                      </div>
                    </div>
                    <div className="mt-3 rounded-xl bg-[var(--dipo-cream-dark)] p-3">
                      <div className="mb-1 flex items-center justify-between">
                        <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">AI Risk Summary</p>
                        <Badge variant={risk.variant}>{risk.level}</Badge>
                      </div>
                      <p className="text-xs text-muted-foreground">{risk.note}</p>
                    </div>
                  </div>
                </div>
              </Card>
            )
          })}
        </div>

        {/* Right Widgets */}
        <div className="space-y-4">
          {/* Portfolio Growth Chart */}
          <Card>
            <CardTitle className="mb-4">Portfolio Growth</CardTitle>
            <div className="flex items-end gap-1 h-24">
              {['AUG', 'SEP', 'OCT', 'NOV', 'DEC', 'JAN'].map((month, i) => (
                <div key={month} className="flex flex-1 flex-col items-center gap-1">
                  <div
                    className={`w-full rounded-t ${i === 5 ? 'bg-[var(--dipo-navy)]' : 'bg-muted'}`}
                    style={{ height: `${40 + i * 10}%` }}
                  />
                  <span className="text-[10px] text-muted-foreground">{month}</span>
                </div>
              ))}
            </div>
          </Card>

          {/* Verification Queue */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between mb-0">
              <CardTitle>Verification Queue</CardTitle>
              <Badge variant="orange">4 Priority</Badge>
            </CardHeader>
            <CardContent className="mt-4 space-y-3">
              {DEMO_VERIFICATION_QUEUE.map((item) => (
                <div key={item.id} className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold">{item.name}</p>
                    <p className="text-xs text-muted-foreground">{item.id}</p>
                  </div>
                  {item.flag === 'biometric' ? (
                    <AlertCircle className="h-4 w-4 text-orange-500" />
                  ) : (
                    <ExternalLink className="h-4 w-4 text-muted-foreground" />
                  )}
                </div>
              ))}
              <button className="button-primary w-full py-2 text-sm">Process All Queue</button>
            </CardContent>
          </Card>

          {/* AI Advisor */}
          <Card variant="brown">
            <div className="flex items-center gap-2 mb-3">
              <Sparkles className="h-4 w-4" />
              <p className="text-sm font-bold">DIPO AI Advisor</p>
            </div>
            <p className="text-sm opacity-90 leading-relaxed italic">
              &ldquo;Portfolio PAR is trending downward by 0.4% this month. Agricultural loan demand is
              spiking early—consider adjusting risk thresholds for smallholder groups.&rdquo;
            </p>
          </Card>
        </div>
      </div>

      {/* Review Panel */}
      {selectedApp && (
        <Card className="border-[var(--dipo-navy)]">
          <CardHeader className="flex flex-row items-center justify-between mb-0">
            <CardTitle>Review: {selectedApp.customerName}</CardTitle>
            <button onClick={() => setSelectedApp(null)} className="text-sm text-muted-foreground hover:text-foreground">Close</button>
          </CardHeader>
          <CardContent className="mt-4">
            <div className="grid gap-6 md:grid-cols-2">
              <div className="space-y-3 text-sm">
                <div className="flex justify-between"><span className="text-muted-foreground">Amount</span><span className="font-bold">MK {selectedApp.loanAmount.toLocaleString()}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Term</span><span className="font-bold">{selectedApp.loanTerm} months</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Purpose</span><span className="font-bold">{selectedApp.purpose}</span></div>
                {selectedApp.trustScore && (
                  <div className="flex justify-between"><span className="text-muted-foreground">Trust Score</span><span className="font-bold text-[var(--dipo-green)]">{selectedApp.trustScore}</span></div>
                )}
              </div>
              <div className="space-y-3">
                <textarea
                  value={reviewNotes}
                  onChange={(e) => setReviewNotes(e.target.value)}
                  placeholder="Review notes..."
                  rows={2}
                  className="dipo-input"
                />
                <textarea
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  placeholder="Rejection reason (if applicable)..."
                  rows={2}
                  className="dipo-input"
                />
                <div className="flex gap-3">
                  <button onClick={handleApproveLoan} disabled={reviewing} className="button-green flex-1">
                    <CheckCircle className="h-4 w-4" /> Approve
                  </button>
                  <button onClick={handleRejectLoan} disabled={reviewing} className="flex-1 rounded-xl bg-red-600 py-2.5 text-sm font-semibold text-white hover:bg-red-700">
                    <XCircle className="h-4 w-4 inline mr-1" /> Reject
                  </button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
