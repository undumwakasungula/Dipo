import Link from 'next/link'
import { ShieldCheck, Sparkles } from 'lucide-react'

export function AppFooter() {
  return (
    <footer className="border-t border-border bg-dipo-cream-dark px-6 py-6">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 sm:flex-row">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-dipo-navy text-white shadow-sm">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-semibold text-dipo-navy">DIPO Malawi</p>
            <p className="text-sm text-muted-foreground">
              © {new Date().getFullYear()} DIPO Malawi. Regulated by Reserve Bank of Malawi.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-2 text-sm text-muted-foreground">
          <span className="inline-flex items-center gap-1 rounded-full border border-dipo-gold/20 bg-white px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-dipo-gold">
            <Sparkles className="h-3 w-3" /> Trusted
          </span>
          <Link href="#" className="transition-colors hover:text-dipo-navy">
            Privacy Policy
          </Link>
          <Link href="#" className="transition-colors hover:text-dipo-navy">
            Terms of Service
          </Link>
          <Link href="#" className="transition-colors hover:text-dipo-navy">
            Regulatory Disclosure
          </Link>
          <Link href="/dashboard/help" className="transition-colors hover:text-dipo-navy">
            Contact Support
          </Link>
        </div>
      </div>
    </footer>
  )
}
