import { AuthBackground } from '@/components/illustrations/decorations'
import { Shield, Sparkles } from 'lucide-react'

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-dipo-cream p-4">
      <AuthBackground />
      <div className="relative w-full max-w-md dipo-scale-in">
        <div className="rounded-2xl border border-border bg-white/95 p-8 shadow-[0_20px_60px_-24px_rgba(0,45,90,0.25)] backdrop-blur-sm">
          <div className="mb-6 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-linear-to-br from-dipo-navy to-dipo-navy-light shadow-lg">
              <Shield className="h-7 w-7 text-white" />
            </div>
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-dipo-gold/20 bg-dipo-cream-dark px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.25em] text-dipo-gold">
              <Sparkles className="h-3 w-3" /> Secure member access
            </div>
            <h1
              className="mb-2 text-4xl font-bold text-dipo-navy"
              style={{ fontFamily: 'var(--font-playfair), Georgia, serif' }}
            >
              DIPO
            </h1>
            <p className="text-sm text-muted-foreground">
              Building Financial Trust for Everyone
            </p>
            <p className="mt-1 text-xs font-medium uppercase tracking-widest text-dipo-gold">
              Regulated by Reserve Bank of Malawi
            </p>
          </div>
          {children}
        </div>
      </div>
    </div>
  )
}
