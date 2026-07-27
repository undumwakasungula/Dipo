import Link from 'next/link'
import {
  ArrowRight,
  BookOpen,
  Landmark,
  MessageCircleMore,
  Phone,
  PiggyBank,
  ShieldCheck,
  Wallet,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

const mainFunctions = [
  { title: 'Loan applications', description: 'Apply for a loan in a few taps.', icon: Landmark },
  { title: 'Loan status', description: 'Check approval progress and repayment updates.', icon: BookOpen },
  { title: 'Savings balance', description: 'View your savings and goal progress.', icon: PiggyBank },
  { title: 'Deposits & payments', description: 'Make deposits and send payments securely.', icon: Wallet },
]

const supportFunctions = [
  'Profile updates',
  'Customer support',
  'Transaction history access',
  'Account guidance for feature-phone users',
]

export default function UssdBankingPage() {
  return (
    <div className="space-y-6">
      <div
        className="rounded-[28px] border border-amber-200 p-6 shadow-sm"
        style={{ background: 'linear-gradient(135deg, #fff9e8 0%, #fef3c7 45%, #f8e6b8 100%)' }}
      >
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <Badge variant="gold" className="mb-3 rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.2em]">
              USSD Banking
            </Badge>
            <h1 className="text-3xl font-bold text-dipo-navy">Banking for customers without smartphones</h1>
            <p className="mt-3 text-sm leading-7 text-dipo-navy/80">
              Our USSD service makes financial services accessible to every customer, even on a simple feature phone.
              No app download, no smartphone needed, and no internet required.
            </p>
          </div>

          <div className="rounded-2xl border border-white/70 bg-white/80 p-4 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-dipo-navy/70">Dial now</p>
            <div className="mt-2 flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-dipo-gold text-white">
                <Phone className="h-5 w-5" />
              </div>
              <div>
                <p className="text-2xl font-bold text-dipo-navy">*555#</p>
                <p className="text-sm text-muted-foreground">Simple and secure</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <Card hover className="border border-border/70">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-dipo-navy">
              <ShieldCheck className="h-5 w-5 text-dipo-gold" />
              What customers can do
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2">
              {mainFunctions.map(({ title, description, icon: Icon }) => (
                <div key={title} className="rounded-2xl border border-amber-100 bg-amber-50/60 p-4">
                  <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-white text-dipo-gold shadow-sm">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="font-semibold text-dipo-navy">{title}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{description}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card hover className="border border-border/70">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-dipo-navy">
              <MessageCircleMore className="h-5 w-5 text-dipo-gold" />
              Added support
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {supportFunctions.map((item) => (
              <div key={item} className="flex items-center gap-2 rounded-xl bg-dipo-cream-dark px-3 py-2 text-sm text-dipo-navy">
                <ArrowRight className="h-4 w-4 text-dipo-gold" />
                {item}
              </div>
            ))}
            <div className="rounded-2xl border border-dipo-green/20 bg-dipo-green/10 p-4 text-sm text-dipo-navy">
              This ensures financial inclusion for feature-phone users and makes everyday banking more accessible.
            </div>
          </CardContent>
        </Card>
      </div>

      <Card hover className="border border-border/70">
        <CardHeader>
          <CardTitle className="text-dipo-navy">How it works</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            <div className="rounded-2xl border border-border p-4">
              <p className="text-sm font-semibold text-dipo-navy">1. Dial the code</p>
              <p className="mt-1 text-sm text-muted-foreground">Customers simply dial *555# on any mobile phone.</p>
            </div>
            <div className="rounded-2xl border border-border p-4">
              <p className="text-sm font-semibold text-dipo-navy">2. Choose a service</p>
              <p className="mt-1 text-sm text-muted-foreground">Select loans, savings, deposits, payments, profile, or support.</p>
            </div>
            <div className="rounded-2xl border border-border p-4">
              <p className="text-sm font-semibold text-dipo-navy">3. Complete the action</p>
              <p className="mt-1 text-sm text-muted-foreground">Use the guided prompts to finish the task quickly and safely.</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="flex items-center justify-between rounded-2xl border border-dipo-gold/20 bg-white p-4 shadow-sm">
        <p className="text-sm text-muted-foreground">
          Designed for customers with limited access to smartphones or mobile data.
        </p>
        <Link href="/dashboard" className="inline-flex items-center gap-2 text-sm font-semibold text-dipo-navy transition-colors hover:text-dipo-gold">
          Back to dashboard <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  )
}
