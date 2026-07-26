'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/lib/auth-context'
import Sidebar from '@/components/layout/sidebar'
import { AppFooter } from '@/components/layout/app-footer'
import { DashboardBackground } from '@/components/illustrations/decorations'

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!loading && !user) {
      router.push('/auth/login')
    }
  }, [user, loading, router])

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--dipo-cream)]">
        <div className="text-center dipo-scale-in">
          <div className="relative mx-auto mb-6 h-16 w-16">
            <div className="absolute inset-0 rounded-full border-4 border-[var(--dipo-cream-dark)]" />
            <div className="absolute inset-0 animate-spin rounded-full border-4 border-transparent border-t-[var(--dipo-navy)] border-r-[var(--dipo-gold)]" />
            <div className="absolute inset-3 flex items-center justify-center rounded-full bg-[var(--dipo-navy)] text-xs font-bold text-white">
              D
            </div>
          </div>
          <p className="font-semibold text-[var(--dipo-navy)]">Loading DIPO...</p>
          <p className="mt-1 text-sm text-muted-foreground">Securing your session</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return null
  }

  return (
    <div className="relative flex min-h-screen bg-[var(--dipo-cream)]">
      <DashboardBackground />
      <Sidebar />
      <div className="flex flex-1 flex-col overflow-hidden">
        <main className="flex-1 overflow-y-auto px-6 py-8 lg:px-10">
          <div className="mx-auto max-w-7xl">{children}</div>
        </main>
        <AppFooter />
      </div>
    </div>
  )
}
