'use client'

import { usePathname, useRouter } from 'next/navigation'
import Link from 'next/link'
import { useAuth } from '@/lib/auth-context'
import { useNotifications } from '@/lib/notification-context'
import {
  LayoutDashboard,
  Wallet,
  Landmark,
  Users,
  Settings,
  LogOut,
  HelpCircle,
  Bell,
  Shield,
  Building2,
  ClipboardList,
  BarChart3,
  FileCheck,
  Search,
  Sparkles,
  ShieldCheck,
} from 'lucide-react'
import { cn } from '@/lib/utils'

interface NavItem {
  href: string
  label: string
  icon: React.ElementType
  roles?: string[]
}

const customerNav: NavItem[] = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/dashboard/wallet', label: 'Wallet', icon: Wallet },
  { href: '/dashboard/loan-marketplace', label: 'Lending', icon: Landmark },
  { href: '/dashboard/vsla', label: 'VSLA Hub', icon: Users },
  { href: '/dashboard/biopay', label: 'Settings', icon: Settings },
]

const adminNav: NavItem[] = [
  { href: '/dashboard/admin-dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/dashboard/organizations', label: 'Organizations', icon: Building2 },
  { href: '/dashboard/staff', label: 'Staff', icon: Users },
  { href: '/dashboard/reports', label: 'Reports', icon: BarChart3 },
  { href: '/dashboard/audit-logs', label: 'Audit Logs', icon: ClipboardList },
  { href: '/dashboard/settings', label: 'Settings', icon: Settings },
]

const loanOfficerNav: NavItem[] = [
  { href: '/dashboard/loan-officer', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/dashboard/loans', label: 'Lending', icon: Landmark },
  { href: '/dashboard/kyc-review', label: 'Verification', icon: FileCheck },
  { href: '/dashboard/reports', label: 'Reports', icon: BarChart3 },
  { href: '/dashboard/settings', label: 'Settings', icon: Settings },
]

const fieldAgentNav: NavItem[] = [
  { href: '/dashboard/field-agent', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/dashboard/meetings', label: 'VSLA Hub', icon: Users },
  { href: '/dashboard/search', label: 'Search', icon: Search },
  { href: '/dashboard/settings', label: 'Settings', icon: Settings },
]

function getNavForRole(role?: string): NavItem[] {
  switch (role) {
    case 'admin':
      return adminNav
    case 'loan_officer':
      return loanOfficerNav
    case 'field_agent':
      return fieldAgentNav
    default:
      return customerNav
  }
}

function getPortalLabel(role?: string): string {
  switch (role) {
    case 'admin':
      return 'SUPER ADMIN'
    case 'loan_officer':
      return 'ADMIN PORTAL'
    case 'field_agent':
      return 'FIELD AGENT'
    default:
      return 'Verified Member'
  }
}

export default function Sidebar() {
  const pathname = usePathname()
  const router = useRouter()
  const { userProfile, logout } = useAuth()
  const { unreadCount } = useNotifications()

  const navItems = getNavForRole(userProfile?.role)
  const portalLabel = getPortalLabel(userProfile?.role)
  const isCustomer = userProfile?.role === 'customer' || !userProfile?.role

  const handleLogout = async () => {
    await logout()
    router.push('/auth/login')
  }

  const initials = userProfile?.fullName
    ?.split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase() || 'U'

  const isActive = (href: string) => {
    if (href === '/dashboard') return pathname === '/dashboard'
    return pathname.startsWith(href)
  }

  return (
    <aside className="flex h-screen w-64 shrink-0 flex-col border-r border-border bg-dipo-cream">
      {/* Logo */}
      <div className="border-b border-border px-6 py-5">
        <Link href="/dashboard" className="block">
          <div className="flex items-center gap-3">
            <div className="relative flex h-11 w-11 items-center justify-center rounded-2xl bg-dipo-navy text-white shadow-sm">
              <div className="absolute inset-0 rounded-2xl bg-dipo-gold/20 blur-sm" />
              <Sparkles className="relative h-5 w-5" />
            </div>
            <div>
              <span className="text-2xl font-bold tracking-tight text-dipo-navy">DIPO</span>
              <p className="mt-0.5 text-xs font-medium uppercase tracking-widest text-muted-foreground">
                {portalLabel}
              </p>
            </div>
          </div>
          <div className="mt-3 inline-flex items-center gap-2 rounded-full border border-dipo-gold/20 bg-dipo-cream-dark px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-dipo-gold">
            <ShieldCheck className="h-3 w-3" /> Trusted access
          </div>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {navItems.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className={cn(
              isActive(href) ? 'dipo-sidebar-link-active' : 'dipo-sidebar-link group',
            )}
          >
            <Icon className={cn('h-4 w-4 shrink-0 transition-transform duration-200', isActive(href) ? '' : 'group-hover:scale-110')} />
            {label}
          </Link>
        ))}

        {/* Extra customer links in a collapsible section */}
        {isCustomer && (
          <div className="pt-4">
            <p className="mb-2 px-4 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
              More
            </p>
            {[
              { href: '/dashboard/kyc', label: 'Verify ID', icon: Shield },
              { href: '/dashboard/trust-score', label: 'Trust Score', icon: BarChart3 },
              { href: '/dashboard/assistant', label: 'AI Assistant', icon: HelpCircle },
              { href: '/dashboard/notifications', label: 'Notifications', icon: Bell },
            ].map(({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                className={cn(
                  'dipo-sidebar-link relative',
                  isActive(href) && 'bg-white text-foreground font-medium'
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {label}
                {href === '/dashboard/notifications' && unreadCount > 0 && (
                  <span className="ml-auto flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </Link>
            ))}
          </div>
        )}
      </nav>

      {/* User Profile */}
      <div className="border-t border-border px-4 py-4">
        <div className="mb-3 flex items-center gap-3 rounded-xl border border-dipo-gold/15 bg-white p-3 shadow-sm">
          <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-dipo-navy text-sm font-bold text-white">
            <div className="absolute inset-0 rounded-full bg-dipo-gold/20 blur-sm" />
            <span className="relative">{initials}</span>
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-foreground">
              {userProfile?.fullName || 'User'}
            </p>
            <p className="truncate text-xs text-muted-foreground">
              {userProfile?.dipoId || userProfile?.email?.slice(0, 12)}
            </p>
          </div>
        </div>

        {isCustomer && userProfile?.kycStatus !== 'verified' && (
          <Link
            href="/dashboard/kyc"
            className="mb-3 flex w-full items-center justify-center rounded-xl border-2 border-dipo-navy py-2 text-xs font-semibold text-dipo-navy transition-colors hover:bg-dipo-navy hover:text-white"
          >
            Verify ID
          </Link>
        )}

        <div className="space-y-1">
          <Link href="/dashboard/help" className="dipo-sidebar-link text-xs">
            <HelpCircle className="h-4 w-4" />
            Support
          </Link>
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-2 text-xs font-medium text-red-600 transition-colors hover:bg-red-50"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </div>
      </div>
    </aside>
  )
}
