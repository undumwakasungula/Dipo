import Link from 'next/link'

export function AppFooter() {
  return (
    <footer className="border-t border-border bg-[var(--dipo-cream-dark)] px-6 py-6">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 sm:flex-row">
        <div className="flex items-center gap-3">
          <span className="text-xl font-bold text-[var(--dipo-navy)]">DIPO</span>
          <span className="text-sm text-muted-foreground">
            © 2024 DIPO Malawi. Regulated by Reserve Bank of Malawi.
          </span>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-4 text-sm text-muted-foreground">
          <Link href="#" className="hover:text-[var(--dipo-navy)] transition-colors">
            Privacy Policy
          </Link>
          <Link href="#" className="hover:text-[var(--dipo-navy)] transition-colors">
            Terms of Service
          </Link>
          <Link href="#" className="hover:text-[var(--dipo-navy)] transition-colors">
            Regulatory Disclosure
          </Link>
          <Link href="/dashboard/help" className="hover:text-[var(--dipo-navy)] transition-colors">
            Contact Support
          </Link>
        </div>
      </div>
    </footer>
  )
}
