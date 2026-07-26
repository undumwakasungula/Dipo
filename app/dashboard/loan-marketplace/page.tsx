'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/lib/auth-context'
import { db } from '@/lib/firebase'
import { collection, getDocs } from 'firebase/firestore'
import { TrustGauge } from '@/components/dashboard/trust-gauge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { toast } from 'sonner'
import { Info, TrendingUp } from 'lucide-react'
import Link from 'next/link'

const DEMO_PRODUCTS = [
  {
    id: '1',
    name: 'NBS Agri-Boost',
    organization: 'NBS BANK LIMITED',
    interestRate: 14.5,
    maxAmount: 2500000,
    minAmount: 50000,
    tenure: 12,
    fitScore: 98,
    fitLabel: '98% Fit',
    fitVariant: 'green' as const,
    message: 'Based on your 782 Trust Score, NBS offers you a 2% rate reduction. Recommended for fertilizer purchase.',
    cta: 'Apply Now',
    ctaStyle: 'primary' as const,
    active: true,
  },
  {
    id: '2',
    name: 'Quick SME Loan',
    organization: 'FINCA MALAWI',
    interestRate: 22,
    maxAmount: 750000,
    minAmount: 10000,
    tenure: 6,
    fitScore: 65,
    fitLabel: 'Medium Risk',
    fitVariant: 'orange' as const,
    message: 'Fast processing within 4 hours. No collateral required for your current Trust Tier.',
    cta: 'View Details',
    ctaStyle: 'outline' as const,
    active: true,
  },
  {
    id: '3',
    name: 'FDH Salary Advance',
    organization: 'FDH BANK PLC',
    interestRate: 12,
    maxAmount: 500000,
    minAmount: 10000,
    tenure: 1,
    fitScore: 90,
    fitLabel: 'Pre-Qualified',
    fitVariant: 'green' as const,
    message: 'Automated approval through DIPO ID. Funds disbursed instantly to your DIPO Wallet.',
    cta: 'Instant Cash',
    ctaStyle: 'primary' as const,
    active: true,
  },
]

export default function LoanMarketplacePage() {
  const { userProfile } = useAuth()
  const router = useRouter()
  const [products, setProducts] = useState(DEMO_PRODUCTS)
  const [loading, setLoading] = useState(true)
  const [purpose, setPurpose] = useState('all')
  const [maxAmount, setMaxAmount] = useState(2500000)
  const [duration, setDuration] = useState('6M')

  const trustScore = userProfile?.trustScore ?? 782
  const tier = trustScore >= 800 ? 'SILVER TIER' : trustScore >= 600 ? 'GOLD TIER' : 'SILVER TIER'

  useEffect(() => {
    const load = async () => {
      try {
        const orgsSnap = await getDocs(collection(db, 'loan_products'))
        if (!orgsSnap.empty) {
          setProducts(
            orgsSnap.docs.map((d) => {
              const p = d.data()
              return {
                id: d.id,
                name: p.name,
                organization: p.organizationName || 'Partner Institution',
                interestRate: p.interestRate,
                maxAmount: p.maxAmount,
                minAmount: p.minAmount,
                tenure: p.tenure || 12,
                fitLabel: 'Pre-Approved',
                fitVariant: 'green' as const,
                message: p.description || 'Tailored to your Trust Score profile.',
                cta: 'Apply Now',
                ctaStyle: 'primary' as const,
                active: p.active !== false,
              }
            })
          )
        }
      } catch {
        // Keep demo products
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const filtered = products.filter(
    (p) => p.maxAmount <= maxAmount * 2 && p.active
  )

  const handleApply = (product: typeof DEMO_PRODUCTS[0]) => {
    toast.success(`Starting application for ${product.name}`)
    router.push('/dashboard/loans')
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-6">
        <div>
          <h1 className="text-3xl font-bold text-[var(--dipo-navy)]">Lending Marketplace</h1>
          <p className="mt-1 text-muted-foreground">
            Find pre-approved financial products tailored to your trust profile.
          </p>
        </div>
        <div className="flex items-center gap-4 rounded-2xl border border-border bg-white p-4 shadow-sm">
          <TrustGauge score={trustScore} maxScore={1000} size="sm" tier={tier} />
          <div>
            <Badge variant="green">Pre-Approved</Badge>
          </div>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <div className="grid gap-4 md:grid-cols-4 md:items-end">
          <div>
            <label className="mb-2 block text-xs font-semibold uppercase tracking-widest text-muted-foreground">
              Loan Purpose
            </label>
            <select
              value={purpose}
              onChange={(e) => setPurpose(e.target.value)}
              className="dipo-input"
            >
              <option value="all">All Purposes</option>
              <option value="agriculture">Agriculture</option>
              <option value="business">Business</option>
              <option value="personal">Personal</option>
            </select>
          </div>
          <div>
            <label className="mb-2 block text-xs font-semibold uppercase tracking-widest text-muted-foreground">
              Max Amount (MWK)
            </label>
            <input
              type="range"
              min={10000}
              max={5000000}
              step={10000}
              value={maxAmount}
              onChange={(e) => setMaxAmount(Number(e.target.value))}
              className="w-full accent-[var(--dipo-navy)]"
            />
            <p className="mt-1 text-xs text-muted-foreground">
              Up to MWK {maxAmount.toLocaleString()}
            </p>
          </div>
          <div>
            <label className="mb-2 block text-xs font-semibold uppercase tracking-widest text-muted-foreground">
              Duration
            </label>
            <div className="flex gap-2">
              {['3M', '6M', '12M'].map((d) => (
                <button
                  key={d}
                  onClick={() => setDuration(d)}
                  className={`flex-1 rounded-xl py-2 text-sm font-semibold transition-colors ${
                    duration === d
                      ? 'bg-[var(--dipo-gold)] text-white'
                      : 'bg-muted text-muted-foreground hover:bg-border'
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>
          <button className="button-primary w-full">Apply Filters</button>
        </div>
      </Card>

      {/* Product Cards */}
      {loading ? (
        <div className="py-12 text-center text-muted-foreground">Loading loan products...</div>
      ) : (
        <div className="grid gap-6 md:grid-cols-3">
          {filtered.map((product) => (
            <Card key={product.id} className="flex flex-col">
              <CardHeader className="flex flex-row items-start justify-between mb-0">
                <div>
                  <CardTitle className="text-lg">{product.name}</CardTitle>
                  <p className="text-xs text-muted-foreground uppercase tracking-wide mt-1">
                    {product.organization}
                  </p>
                </div>
                <Badge variant={product.fitVariant}>{product.fitLabel}</Badge>
              </CardHeader>
              <CardContent className="mt-4 flex flex-1 flex-col">
                <div className="space-y-2 mb-4 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Interest Rate</span>
                    <span className="font-semibold">{product.interestRate}% p.a.</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Max Amount</span>
                    <span className="font-semibold">MWK {product.maxAmount.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Repayment</span>
                    <span className="font-semibold">{product.tenure} Months</span>
                  </div>
                </div>
                <div className="mb-4 rounded-xl bg-[var(--dipo-cream-dark)] p-3 text-sm text-muted-foreground">
                  {product.message}
                </div>
                <button
                  onClick={() => handleApply(product)}
                  className={`mt-auto w-full ${product.ctaStyle === 'primary' ? 'button-primary' : 'button-outline'}`}
                >
                  {product.cta}
                </button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Empowered Borrowing Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#1a4a5c] to-[var(--dipo-green)] p-8 text-white">
        <div className="grid gap-6 lg:grid-cols-2 lg:items-center">
          <div>
            <h2 className="mb-3 text-2xl font-bold">Empowered Borrowing</h2>
            <p className="text-sm opacity-90 leading-relaxed">
              Your DIPO Digital Identity acts as digital collateral. A higher Trust Score unlocks
              lower interest rates across all partner institutions in the marketplace.
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <Badge variant="gold" className="bg-white/20 text-white">+42pts this month</Badge>
              <Badge variant="gold" className="bg-white/20 text-white">Identity Level 3</Badge>
            </div>
          </div>
          <Card className="bg-white/10 border-white/20 text-white backdrop-blur-sm">
            <p className="mb-4 text-xs font-semibold uppercase tracking-widest opacity-70">
              Market Prediction
            </p>
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="opacity-80">Avg. Marketplace APR</span>
                <span className="font-bold">18.4%</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="opacity-80">Your Personalized APR</span>
                <span className="font-bold text-green-300">14.1%</span>
              </div>
              <div className="border-t border-white/20 pt-3 text-xs opacity-80">
                Save approximately MWK 45,000 in interest per annum
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}
