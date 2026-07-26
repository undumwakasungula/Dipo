export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--dipo-cream)] p-4">
      <div className="w-full max-w-md">
        <div className="rounded-2xl border border-border bg-white p-8 shadow-lg">
          <div className="mb-8 text-center">
            <h1
              className="mb-2 text-4xl font-bold text-[var(--dipo-navy)]"
              style={{ fontFamily: 'var(--font-playfair), Georgia, serif' }}
            >
              DIPO
            </h1>
            <p className="text-sm text-muted-foreground">
              Building Financial Trust for Everyone
            </p>
            <p className="mt-1 text-xs text-[var(--dipo-gold)] font-medium uppercase tracking-widest">
              Regulated by Reserve Bank of Malawi
            </p>
          </div>
          {children}
        </div>
      </div>
    </div>
  )
}
