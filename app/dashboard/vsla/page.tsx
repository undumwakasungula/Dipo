'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useAuth } from '@/lib/auth-context'
import { db } from '@/lib/firebase'
import { collection, query, where, getDocs } from 'firebase/firestore'
import {
  Plus,
  FileText,
  TrendingUp,
  Sparkles,
  Search,
  MoreVertical,
  Calendar,
  CheckCircle2,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

interface GroupMember {
  id: string
  name: string
  role: string
  contributions: number
  loanBalance: number
  status: 'up_to_date' | 'pending'
}

const DEMO_GROUP = {
  name: 'Ziwiriri Savings Group',
  id: 'VSLA-MW-7729-22',
  totalContributions: 4280000,
  activeLoans: 840000,
  socialFund: 125000,
  nextShareOut: 'Nov 15, 2024',
  nextMeeting: 'September 12th, 14:00 PM · Community Hall A',
  agenda: 'Q3 Loan Applications & Social Fund Review',
  memberShare: 142000,
  sharePercent: 8.4,
  sharesPurchased: 45.0,
  interestEarned: 12400,
}

const DEMO_MEMBERS: GroupMember[] = [
  { id: '1', name: 'Ephraim Phiri', role: 'LEADER', contributions: 520000, loanBalance: 0, status: 'up_to_date' },
  { id: '2', name: 'Grace Mwale', role: 'SECRETARY', contributions: 380000, loanBalance: 120000, status: 'pending' },
  { id: '3', name: 'James Banda', role: 'MEMBER', contributions: 290000, loanBalance: 0, status: 'up_to_date' },
  { id: '4', name: 'Mercy Kumwenda', role: 'MEMBER', contributions: 210000, loanBalance: 0, status: 'up_to_date' },
]

export default function VSLAHubPage() {
  const { user, userProfile } = useAuth()
  const [group, setGroup] = useState(DEMO_GROUP)
  const [members, setMembers] = useState<GroupMember[]>(DEMO_MEMBERS)

  useEffect(() => {
    if (!user) return
    const loadGroup = async () => {
      try {
        const q = query(collection(db, 'savings_groups'), where('members', 'array-contains', user.uid))
        const snap = await getDocs(q)
        if (!snap.empty) {
          const data = snap.docs[0].data()
          setGroup((prev) => ({
            ...prev,
            name: data.name || prev.name,
            totalContributions: data.totalSavings || prev.totalContributions,
          }))
        }
      } catch {
        // Use demo data
      }
    }
    loadGroup()
  }, [user])

  const roleBadge = (role: string) => {
    const colors: Record<string, string> = {
      LEADER: 'bg-[var(--dipo-navy)] text-white',
      SECRETARY: 'bg-[#e6eef5] text-[var(--dipo-navy)]',
      MEMBER: 'bg-muted text-muted-foreground',
    }
    return colors[role] || colors.MEMBER
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="dipo-section-label mb-1">Community Finance</p>
          <h1 className="text-3xl font-bold text-[var(--dipo-navy)]">{group.name}</h1>
          <div className="mt-2 flex items-center gap-2">
            <Badge variant="green">
              <CheckCircle2 className="mr-1 h-3 w-3" />
              ID: {group.id}
            </Badge>
          </div>
        </div>
        <div className="flex gap-3">
          <button className="button-primary">
            <Plus className="h-4 w-4" /> Contribute Now
          </button>
          <button className="button-outline">
            <FileText className="h-4 w-4" /> View Bylaws
          </button>
        </div>
      </div>

      {/* Financial Summary */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <div className="flex items-start justify-between mb-4">
            <p className="dipo-section-label">Total Group Contributions</p>
            <Badge variant="green">+12.4% this month</Badge>
          </div>
          <p className="text-4xl font-bold text-[var(--dipo-navy)] mb-6">
            MK {group.totalContributions.toLocaleString()}
          </p>
          <div className="grid grid-cols-3 gap-4 border-t border-border pt-4">
            <div>
              <p className="text-xs text-muted-foreground mb-1">Active Loans</p>
              <p className="text-sm font-semibold">MK {group.activeLoans.toLocaleString()}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-1">Social Fund</p>
              <p className="text-sm font-semibold">MK {group.socialFund.toLocaleString()}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-1">Next Share-Out</p>
              <p className="text-sm font-semibold text-[var(--dipo-green)]">{group.nextShareOut}</p>
            </div>
          </div>
        </Card>

        <Card variant="gold">
          <div className="flex items-center gap-2 mb-4">
            <Calendar className="h-5 w-5" />
            <p className="text-sm font-semibold uppercase tracking-widest opacity-80">Next Meeting Date</p>
          </div>
          <p className="text-xl font-bold mb-2">{group.nextMeeting}</p>
          <p className="text-sm opacity-80 italic mb-6">Agenda: {group.agenda}</p>
          <button className="rounded-xl bg-white/20 px-4 py-2 text-sm font-semibold hover:bg-white/30 transition-colors">
            Add to Calendar
          </button>
        </Card>
      </div>

      {/* Personal Insight */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardTitle className="mb-6">Your Member Share</CardTitle>
          <div className="flex items-center gap-8">
            <div className="relative h-32 w-32">
              <svg className="h-full w-full -rotate-90" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="40" fill="none" stroke="#e8e4dc" strokeWidth="12" />
                <circle
                  cx="50" cy="50" r="40" fill="none"
                  stroke="var(--dipo-navy)" strokeWidth="12"
                  strokeDasharray={`${group.sharePercent * 2.51} 251`}
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-lg font-bold">MK {(group.memberShare / 1000).toFixed(0)}k</span>
                <span className="text-xs text-muted-foreground">{group.sharePercent}% of total</span>
              </div>
            </div>
            <div className="space-y-3">
              <div>
                <p className="text-xs text-muted-foreground">Shares Purchased</p>
                <p className="text-lg font-bold">{group.sharesPurchased}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Interest Earned</p>
                <p className="text-lg font-bold text-[var(--dipo-green)]">+MK {group.interestEarned.toLocaleString()}</p>
              </div>
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-center gap-2 mb-4">
            <Sparkles className="h-5 w-5 text-[var(--dipo-gold)]" />
            <CardTitle>AI Financial Insight</CardTitle>
            <Badge variant="gold" className="ml-auto">Platinum Tier Path</Badge>
          </div>
          <p className="text-sm text-muted-foreground leading-relaxed mb-4">
            Your contribution history has improved your <strong>DIPO Trust Score by 14 points</strong>.
            You are now eligible for a personal loan of up to <strong>MK 450,000</strong>.
          </p>
          <Link href="/dashboard/trust-score" className="text-sm font-semibold text-[var(--dipo-navy)] hover:underline">
            See how this affects my credit profile →
          </Link>
        </Card>
      </div>

      {/* Members Table */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between mb-0">
          <CardTitle>Group Members</CardTitle>
          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input className="dipo-input pl-9 py-2 w-48" placeholder="Search members..." />
            </div>
          </div>
        </CardHeader>
        <CardContent className="mt-4 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left">
                <th className="pb-3 font-semibold text-muted-foreground">Member</th>
                <th className="pb-3 font-semibold text-muted-foreground">Role</th>
                <th className="pb-3 font-semibold text-muted-foreground">Total Contributions</th>
                <th className="pb-3 font-semibold text-muted-foreground">Loan Balance</th>
                <th className="pb-3 font-semibold text-muted-foreground">Status</th>
                <th className="pb-3"></th>
              </tr>
            </thead>
            <tbody>
              {members.map((member) => (
                <tr key={member.id} className="border-b border-border last:border-0">
                  <td className="py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--dipo-navy)] text-xs font-bold text-white">
                        {member.name.split(' ').map((n) => n[0]).join('')}
                      </div>
                      <div>
                        <p className="font-semibold">{member.name}</p>
                        <p className="text-xs text-muted-foreground">ID-{member.id.padStart(4, '0')}</p>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${roleBadge(member.role)}`}>
                      {member.role}
                    </span>
                  </td>
                  <td className="font-medium">MK {member.contributions.toLocaleString()}</td>
                  <td className={member.loanBalance > 0 ? 'font-medium text-orange-600' : 'text-muted-foreground'}>
                    {member.loanBalance > 0 ? `MK ${member.loanBalance.toLocaleString()}` : '—'}
                  </td>
                  <td>
                    <span className={`flex items-center gap-1.5 text-xs font-medium ${member.status === 'up_to_date' ? 'text-[var(--dipo-green)]' : 'text-orange-600'}`}>
                      <span className={`h-2 w-2 rounded-full ${member.status === 'up_to_date' ? 'bg-[var(--dipo-green)]' : 'bg-orange-500'}`} />
                      {member.status === 'up_to_date' ? 'Up to date' : 'Pending Payment'}
                    </span>
                  </td>
                  <td>
                    <button className="p-1 text-muted-foreground hover:text-foreground">
                      <MoreVertical className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="mt-4 text-center">
            <button className="text-sm font-semibold text-[var(--dipo-navy)] hover:underline">
              View all 24 group members
            </button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
