'use client'

import { useState, useEffect } from 'react'
import Image from 'next/image'
import { useAuth } from '@/lib/auth-context'
import { useRouter } from 'next/navigation'
import { db } from '@/lib/firebase'
import { collection, getDocs, query, where } from 'firebase/firestore'
import {
  Building2,
  Users,
  TrendingUp,
  AlertCircle,
  Activity,
  Bell,
  Search,
  Plus,
  MoreVertical,
  ShieldCheck,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { DipoLineChart, DipoPieChart } from '@/components/ui/dipo-charts'

const DEMO_ORGS = [
  { name: 'Standard Bank Malawi', type: 'Commercial Bank', users: 842300, par: 2.4, status: 'active' },
  { name: 'C.U.S.L SACCO', type: 'SACCO', users: 42150, par: 5.1, status: 'active' },
  { name: 'FinDirect MFI', type: 'Micro-Finance', users: 12800, par: 12.8, status: 'suspended' },
]

export default function AdminDashboardPage() {
  const { userProfile } = useAuth()
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({
    totalOrganizations: 142,
    digitalIdentities: 2840000,
    ecosystemPAR: 4.2,
    totalLiquidity: 14800000000,
    totalUsers: 0,
    kycPendingCount: 0,
  })
  const [orgs, setOrgs] = useState(DEMO_ORGS)

  const adoptionTrend = [
    { name: 'Jan', value: 780000 },
    { name: 'Feb', value: 920000 },
    { name: 'Mar', value: 1080000 },
    { name: 'Apr', value: 1240000 },
    { name: 'May', value: 1380000 },
    { name: 'Jun', value: 1520000 },
  ]

  const institutionMix = [
    { name: 'Banks', value: 35 },
    { name: 'SACCOs', value: 40 },
    { name: 'MFIs', value: 25 },
  ]

  useEffect(() => {
    if (userProfile?.role !== 'admin') {
      router.push('/dashboard')
      return
    }
    loadDashboardData()
  }, [userProfile, router])

  const loadDashboardData = async () => {
    setLoading(true)
    try {
      const orgsSnap = await getDocs(collection(db, 'organizations'))
      const usersSnap = await getDocs(collection(db, 'users'))
      const kycQuery = query(collection(db, 'users'), where('kycStatus', '==', 'pending'))
      const kycSnap = await getDocs(kycQuery)

      setStats((s) => ({
        ...s,
        totalOrganizations: orgsSnap.size || 142,
        totalUsers: usersSnap.size,
        digitalIdentities: usersSnap.size > 0 ? usersSnap.size : 2840000,
        kycPendingCount: kycSnap.size,
      }))

      if (orgsSnap.size > 0) {
        setOrgs(
          orgsSnap.docs.slice(0, 5).map((d) => ({
            name: d.data().name || 'Organization',
            type: d.data().type || 'Institution',
            users: d.data().activeUsers || 0,
            par: d.data().par || 0,
            status: d.data().status || 'active',
          }))
        )
      }
    } catch (error) {
      console.error('Error loading admin dashboard:', error)
    } finally {
      setLoading(false)
    }
  }

  if (userProfile?.role !== 'admin') {
    return (
      <div className="py-12 text-center">
        <AlertCircle className="mx-auto mb-4 h-12 w-12 text-muted-foreground" />
        <p className="text-muted-foreground">Only platform admins can access this dashboard.</p>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="flex h-full w-full items-center justify-center">
        <div className="flex h-14 w-14 border-4 rounded-full ">
          <div className="h-12 w-12 animate-spin rounded-full border-b-4 border-[var(--dipo-navy)]" />
        </div>
      </div>
      
    )
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <h1 className="text-3xl font-bold text-[var(--dipo-navy)]">Ecosystem Overview</h1>
            <Badge variant="navy" className="flex items-center gap-1">
              <ShieldCheck className="h-3 w-3" /> Super Admin
            </Badge>
          </div>
          <p className="text-muted-foreground">Real-time platform performance &amp; compliance.</p>
        </div>
        <div className="flex items-center gap-3">
          <Badge variant="green">
            <Activity className="mr-1 h-3 w-3" /> Systems Stable
          </Badge>
          <span className="text-xs text-muted-foreground">API Latency: 42ms</span>
          <button className="relative rounded-xl p-2 hover:bg-muted">
            <Bell className="h-5 w-5 text-muted-foreground" />
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Total Organizations', value: stats.totalOrganizations.toLocaleString(), sub: 'Banks, SACCOs & MFIs', trend: '+12.5%', trendUp: true },
          { label: 'Digital Identities', value: `${(stats.digitalIdentities / 1000000).toFixed(2)}M`, sub: 'Verified Malawian Citizens', trend: '+84k', trendUp: true },
          { label: 'Ecosystem PAR', value: `${stats.ecosystemPAR}%`, sub: 'Platform-wide Risk Avg', trend: '-0.4%', trendUp: false },
          { label: 'Total Liquidity', value: `${(stats.totalLiquidity / 1000000000).toFixed(1)}B`, sub: 'Active Transaction Value', trend: '+MWK 4.2B', trendUp: true },
        ].map((kpi) => (
          <Card key={kpi.label}>
            <p className="dipo-section-label mb-2">{kpi.label}</p>
            <p className="text-3xl font-bold text-[var(--dipo-navy)]">{kpi.value}</p>
            <div className="mt-2 flex items-center justify-between">
              <p className="text-xs text-muted-foreground">{kpi.sub}</p>
              <span className={`text-xs font-semibold ${kpi.trendUp ? 'text-[var(--dipo-green)]' : 'text-red-600'}`}>
                {kpi.trend}
              </span>
            </div>
          </Card>
        ))}
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="mb-0">
            <CardTitle>Adoption Trend</CardTitle>
            <p className="text-sm text-muted-foreground">Verified identities added across the ecosystem</p>
          </CardHeader>
          <CardContent className="mt-4">
            <DipoLineChart data={adoptionTrend} color="#143b59" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="mb-0">
            <CardTitle>Institution Mix</CardTitle>
            <p className="text-sm text-muted-foreground">Composition of connected financial providers</p>
          </CardHeader>
          <CardContent className="mt-2">
            <DipoPieChart data={institutionMix} />
          </CardContent>
        </Card>
      </div>

      {/* Map + Platform Health */}
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between mb-0">
            <CardTitle>Regional Adoption Density</CardTitle>
            <div className="flex gap-1">
              {['NORTH', 'CENTRAL', 'SOUTH'].map((region) => (
                <button
                  key={region}
                  className={`rounded-lg px-3 py-1 text-xs font-semibold ${
                    region === 'CENTRAL' ? 'bg-[var(--dipo-navy)] text-white' : 'text-muted-foreground hover:bg-muted'
                  }`}
                >
                  {region}
                </button>
              ))}
            </div>
          </CardHeader>
          <CardContent className="mt-4">
            <div className="grid gap-4 lg:grid-cols-[1.4fr_0.9fr]">
              <div className="relative overflow-hidden rounded-3xl bg-white/90 shadow-inner">
                <div className="relative h-full overflow-hidden rounded-3xl">
                  <Image
                    src="/simple-flat-vector-illustration-of-the-map-silhoue.svg"
                    alt="Regional adoption map"
                    fill
                    className="object-cover"
                  />
                </div>
                <div className="absolute inset-x-0 bottom-0 mx-4 mb-4 flex flex-wrap gap-2 rounded-3xl bg-slate-950/80 px-3 py-2 text-xs text-white shadow-2xl backdrop-blur-sm">
                  <span className="rounded-full bg-white/10 px-2 py-1">Lilongwe Hub</span>
                  <span className="rounded-full bg-white/10 px-2 py-1">Growth Corridor</span>
                  <span className="rounded-full bg-white/10 px-2 py-1">High Adoption</span>
                </div>
              </div>

              <div className="space-y-3">
                <div className="rounded-3xl bg-white/90 p-4 shadow-sm">
                  <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Primary adoption center</p>
                  <p className="mt-2 text-lg font-semibold text-[var(--dipo-navy)]">Lilongwe</p>
                  <p className="mt-1 text-sm text-muted-foreground">1.2M verified digital identities with rapid expansion across the central belt.</p>
                </div>
                <div className="rounded-3xl bg-white/90 p-4 shadow-sm">
                  <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Emerging hotspot</p>
                  <p className="mt-2 text-lg font-semibold text-[var(--dipo-navy)]">Southern Corridor</p>
                  <p className="mt-1 text-sm text-muted-foreground">Fastest onboarding growth in Q2, supported by local partner networks.</p>
                </div>
                <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
                  {[
                    { label: 'High Density', color: 'bg-[var(--dipo-navy)]' },
                    { label: 'Medium Density', color: 'bg-[var(--dipo-gold)]' },
                    { label: 'Emerging Hub', color: 'bg-muted' },
                  ].map(({ label, color }) => (
                    <span key={label} className="flex items-center gap-2 rounded-full bg-white/80 px-3 py-2 shadow-sm">
                      <span className={`h-2.5 w-2.5 rounded-full ${color}`} />
                      {label}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardTitle className="mb-4">Platform Health</CardTitle>
          <div className="space-y-4">
            <div>
              <div className="mb-2 flex justify-between text-sm">
                <span>API Uptime (24H)</span>
                <span className="font-bold text-[var(--dipo-green)]">99.98%</span>
              </div>
              <div className="flex h-2 gap-0.5 overflow-hidden rounded-full">
                {Array.from({ length: 20 }).map((_, i) => (
                  <div key={i} className={`flex-1 ${i === 17 ? 'bg-orange-400' : 'bg-[var(--dipo-green)]'}`} />
                ))}
              </div>
            </div>
            <div className="rounded-xl border border-red-200 bg-red-50 p-3">
              <p className="text-xs font-bold text-red-800">Fraud Flag</p>
              <p className="mt-1 text-xs text-red-700">
                Lilongwe-2 Cluster: High volume of rapid ID verifications detected 12 minutes ago.
              </p>
            </div>
            <div className="flex items-center justify-between rounded-xl bg-orange-50 p-3">
              <p className="text-xs font-semibold text-orange-800">MFI Gateway Latency</p>
              <Badge variant="orange">High Latency</Badge>
            </div>
            <button className="button-outline w-full py-2 text-sm">View Full Logs</button>
          </div>
        </Card>
      </div>

      {/* Organization Table */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between mb-0">
          <CardTitle>Organization Management</CardTitle>
          <div className="flex gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input className="dipo-input pl-9 py-2 w-56" placeholder="Search Banks / SACCOs..." />
            </div>
            <button className="button-primary py-2">
              <Plus className="h-4 w-4" /> Onboard
            </button>
          </div>
        </CardHeader>
        <CardContent className="mt-4 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left">
                <th className="pb-3 font-semibold text-muted-foreground">Institution</th>
                <th className="pb-3 font-semibold text-muted-foreground">Type</th>
                <th className="pb-3 font-semibold text-muted-foreground">Active Users</th>
                <th className="pb-3 font-semibold text-muted-foreground">PAR</th>
                <th className="pb-3 font-semibold text-muted-foreground">Status</th>
                <th className="pb-3"></th>
              </tr>
            </thead>
            <tbody>
              {orgs.map((org) => (
                <tr key={org.name} className="border-b border-border last:border-0">
                  <td className="py-4 font-semibold">{org.name}</td>
                  <td className="py-4 text-muted-foreground">{org.type}</td>
                  <td className="py-4">{org.users.toLocaleString()}</td>
                  <td className="py-4">{org.par}%</td>
                  <td className="py-4">
                    {org.status === 'active' ? (
                      <Badge variant="green">Active</Badge>
                    ) : (
                      <Badge variant="red">Suspended</Badge>
                    )}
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
        </CardContent>
      </Card>
    </div>
  )
}
