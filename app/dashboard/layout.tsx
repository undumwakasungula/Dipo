'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/lib/auth-context'
import Sidebar from '@/components/layout/sidebar'
import { AppFooter } from '@/components/layout/app-footer'
import { DashboardBackground } from '@/components/illustrations/decorations'
import Link from 'next/link'
import { Menu, X } from 'lucide-react'

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth()
  const router = useRouter()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  useEffect(() => {
    if (!loading && !user) {
      router.push('/auth/login')
    }
  }, [user, loading, router])

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-dipo-cream">
        <div className="text-center dipo-scale-in">
          <div className="relative mx-auto mb-6 h-16 w-16">
            <div className="absolute inset-0 rounded-full border-4 border-dipo-cream-dark" />
            <div className="absolute inset-0 animate-spin rounded-full border-4 border-transparent border-t-dipo-navy border-r-dipo-gold" />
            <div className="absolute inset-3 flex items-center justify-center rounded-full bg-dipo-navy text-xs font-bold text-white">
              D
            </div>
          </div>
          <p className="font-semibold text-dipo-navy">Loading DIPO...</p>
          <p className="mt-1 text-sm text-muted-foreground">Securing your session</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return null
  }

  return (
    <div className="relative flex min-h-screen bg-dipo-cream">
      <DashboardBackground />
      <div className="fixed inset-0 z-40 bg-black/20 lg:hidden" style={{ display: mobileMenuOpen ? 'block' : 'none' }} onClick={() => setMobileMenuOpen(false)} />
      
      <div className={`fixed inset-y-0 left-0 z-50 w-64 transform transition-transform duration-300 lg:static lg:translate-x-0 ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <Sidebar />
      </div>
      
      <div className="flex flex-1 flex-col overflow-hidden lg:ml-0">
        <div className="flex items-center justify-between border-b border-border bg-dipo-cream/95 px-4 py-3 backdrop-blur sm:px-6 lg:hidden">
          <Link href="/dashboard" className="text-sm font-semibold text-dipo-navy">
            DIPO Dashboard
          </Link>
          <button
            type="button"
            onClick={() => setMobileMenuOpen((open) => !open)}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-white text-dipo-navy"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
        <main className="flex-1 overflow-y-auto px-4 py-4 sm:px-6 lg:px-10 lg:py-8">
          <div className="mx-auto max-w-7xl">{children}</div>
        </main>
        <AppFooter />
      </div>
    </div>
  )
}
