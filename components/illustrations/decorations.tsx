import Image from "next/image"

export function HeroBackground() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      {/* Gradient orbs */}
      <div className="dipo-orb absolute -left-32 -top-32 h-96 w-96 rounded-full bg-[var(--dipo-navy)]/5 blur-3xl" />
      <div className="dipo-orb-delay absolute -right-24 top-1/4 h-80 w-80 rounded-full bg-[var(--dipo-gold)]/8 blur-3xl" />
      <div className="dipo-orb absolute bottom-0 left-1/3 h-64 w-64 rounded-full bg-[var(--dipo-green)]/5 blur-3xl" />

      {/* Grid pattern */}
      <Image
          src={'seamless-abstract-background-pattern-for-a-fintech.svg'}
          alt={'Background pattern'}
          width={800}
          height={800}
          className="h-full w-full object-cover opacity-5"
          priority
        />
      {/* <svg className="absolute inset-0 h-full w-full opacity-[0.03]" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern id="dipo-grid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="var(--dipo-navy)" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#dipo-grid)" />
      </svg> */}

      {/* Floating decorative shapes */}
      <svg className="dipo-float absolute right-[10%] top-[20%] h-16 w-16 opacity-20" viewBox="0 0 64 64" fill="none">
        <circle cx="32" cy="32" r="28" stroke="var(--dipo-gold)" strokeWidth="2" strokeDasharray="6 4" />
        <circle cx="32" cy="32" r="16" fill="var(--dipo-gold)" opacity="0.3" />
      </svg>
      <svg className="dipo-float-delay absolute left-[8%] top-[35%] h-12 w-12 opacity-15" viewBox="0 0 48 48" fill="none">
        <rect x="8" y="8" width="32" height="32" rx="8" stroke="var(--dipo-navy)" strokeWidth="2" transform="rotate(15 24 24)" />
      </svg>
      <svg className="dipo-float absolute right-[25%] bottom-[30%] h-10 w-10 opacity-10" viewBox="0 0 40 40" fill="var(--dipo-green)">
        <polygon points="20,4 36,36 4,36" />
      </svg>
    </div>
  )
}

export function AuthBackground() {
  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden>
      <div className="dipo-orb absolute -left-20 top-1/4 h-72 w-72 rounded-full bg-[var(--dipo-navy)]/6 blur-3xl" />
      <div className="dipo-orb-delay absolute -right-16 bottom-1/4 h-64 w-64 rounded-full bg-[var(--dipo-gold)]/8 blur-3xl" />
      <svg className="absolute bottom-8 left-1/2 -translate-x-1/2 opacity-[0.04]" width="400" height="120" viewBox="0 0 400 120" fill="none">
        <path d="M0 80 Q100 20 200 80 T400 80" stroke="var(--dipo-navy)" strokeWidth="2" fill="none" />
        <path d="M0 100 Q100 40 200 100 T400 100" stroke="var(--dipo-gold)" strokeWidth="1.5" fill="none" />
      </svg>
    </div>
  )
}

export function DashboardBackground() {
  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden -z-10" aria-hidden>
      <div className="absolute right-0 top-0 h-96 w-96 rounded-full bg-[var(--dipo-navy)]/[0.02] blur-3xl" />
      <div className="absolute bottom-0 left-0 h-64 w-64 rounded-full bg-[var(--dipo-gold)]/[0.03] blur-3xl" />
    </div>
  )
}

interface EmptyIllustrationProps {
  type?: 'wallet' | 'transactions' | 'loans' | 'search'
  className?: string
}

export function EmptyIllustration({ type = 'wallet', className }: EmptyIllustrationProps) {
  const icons: Record<string, React.ReactNode> = {
    wallet: (
      <svg viewBox="0 0 120 120" className="h-24 w-24" fill="none">
        <rect x="20" y="35" width="80" height="55" rx="10" fill="var(--dipo-cream-dark)" stroke="var(--dipo-navy)" strokeWidth="2" />
        <rect x="20" y="35" width="80" height="18" rx="10" fill="var(--dipo-navy)" opacity="0.15" />
        <circle cx="75" cy="62" r="8" fill="var(--dipo-gold)" opacity="0.6" />
        <path d="M30 75 L50 75 M30 82 L60 82" stroke="var(--dipo-navy)" strokeWidth="2" strokeLinecap="round" opacity="0.3" />
      </svg>
    ),
    transactions: (
      <svg viewBox="0 0 120 120" className="h-24 w-24" fill="none">
        <rect x="25" y="20" width="70" height="80" rx="8" fill="var(--dipo-cream-dark)" stroke="var(--dipo-navy)" strokeWidth="2" />
        {[0, 1, 2, 3].map((i) => (
          <g key={i}>
            <circle cx="40" cy={38 + i * 18} r="5" fill="var(--dipo-green)" opacity={0.4 + i * 0.1} />
            <rect x="52" y={34 + i * 18} width="35" height="4" rx="2" fill="var(--dipo-navy)" opacity="0.2" />
            <rect x="52" y={41 + i * 18} width="25" height="3" rx="1.5" fill="var(--dipo-navy)" opacity="0.1" />
          </g>
        ))}
      </svg>
    ),
    loans: (
      <svg viewBox="0 0 120 120" className="h-24 w-24" fill="none">
        <circle cx="60" cy="60" r="35" fill="var(--dipo-green-light)" stroke="var(--dipo-green)" strokeWidth="2" />
        <text x="60" y="58" textAnchor="middle" fill="var(--dipo-green)" fontSize="22" fontWeight="bold">MK</text>
        <text x="60" y="74" textAnchor="middle" fill="var(--dipo-green)" fontSize="10" opacity="0.7">LOAN</text>
        <path d="M60 25 L60 15 M60 105 L60 95 M25 60 L15 60 M105 60 L95 60" stroke="var(--dipo-gold)" strokeWidth="2" strokeLinecap="round" opacity="0.5" />
      </svg>
    ),
    search: (
      <svg viewBox="0 0 120 120" className="h-24 w-24" fill="none">
        <circle cx="52" cy="52" r="28" fill="var(--dipo-cream-dark)" stroke="var(--dipo-navy)" strokeWidth="3" />
        <line x1="72" y1="72" x2="95" y2="95" stroke="var(--dipo-gold)" strokeWidth="4" strokeLinecap="round" />
        <circle cx="52" cy="52" r="12" fill="var(--dipo-navy)" opacity="0.1" />
      </svg>
    ),
  }

  return (
    <div className={`dipo-float flex flex-col items-center ${className || ''}`}>
      {icons[type]}
    </div>
  )
}

export function PartnerLogo({ name }: { name: string }) {
  const initials = name.split(' ').map(w => w[0]).join('').slice(0, 3)
  return (
    <div className="group flex flex-col items-center gap-2 transition-transform duration-300 hover:scale-105">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-border bg-white shadow-sm transition-all duration-300 group-hover:border-[var(--dipo-gold)] group-hover:shadow-md">
        <span className="text-sm font-bold text-[var(--dipo-navy)]">{initials}</span>
      </div>
      <span className="text-xs font-semibold text-muted-foreground transition-colors group-hover:text-[var(--dipo-navy)]">
        {name}
      </span>
    </div>
  )
}

export function TrustShieldIllustration({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M40 8 L68 20 V38 C68 54 55 66 40 72 C25 66 12 54 12 38 V20 L40 8Z"
        fill="var(--dipo-green-light)"
        stroke="var(--dipo-green)"
        strokeWidth="2"
        className="dipo-shield-draw"
      />
      <path
        d="M30 40 L37 47 L52 32"
        stroke="var(--dipo-green)"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="dipo-check-draw"
      />
    </svg>
  )
}
