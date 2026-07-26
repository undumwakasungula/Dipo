'use client';

'use client';

import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/lib/auth-context';
import { useNotifications } from '@/lib/notification-context';
import { LogOut, Home, Wallet, FileText, Target, Users, BarChart3, MessageSquare, User, TrendingUp, Smartphone, Bell, CreditCard, ClipboardList, Search, MapPin, FolderOpen, HelpCircle, PieChart, ArrowUp, ArrowDown, Building2 } from 'lucide-react';

export default function Navigation() {
  const { userProfile, logout } = useAuth();
  const { unreadCount } = useNotifications();
  const router = useRouter();

  const handleLogout = async () => {
    await logout();
    router.push('/auth/login');
  };

  const navItems = [
    { href: '/dashboard', label: 'Dashboard', icon: Home, roles: ['customer', 'loan_officer', 'admin', 'field_agent', 'customer_support', 'auditor'] },
    { href: '/dashboard/wallet', label: 'Wallet', icon: Wallet, roles: ['customer'] },
    { href: '/dashboard/deposit', label: 'Deposit', icon: ArrowDown, roles: ['customer'] },
    { href: '/dashboard/withdrawals', label: 'Withdraw', icon: ArrowUp, roles: ['customer'] },
    { href: '/dashboard/kyc', label: 'KYC', icon: FileText, roles: ['customer'] },
    { href: '/dashboard/files', label: 'Files', icon: FolderOpen, roles: ['customer'] },
    { href: '/dashboard/savings-goals', label: 'Goals', icon: Target, roles: ['customer'] },
    { href: '/dashboard/biopay', label: 'BioPay', icon: Smartphone, roles: ['customer'] },
    { href: '/dashboard/trust-score', label: 'Trust Score', icon: TrendingUp, roles: ['customer'] },
    { href: '/dashboard/loan-marketplace', label: 'Marketplace', icon: BarChart3, roles: ['customer'] },
    { href: '/dashboard/loans', label: 'Loans', icon: BarChart3, roles: ['customer', 'loan_officer'] },
    { href: '/dashboard/loan-repayment', label: 'Repayment', icon: CreditCard, roles: ['customer'] },
    { href: '/dashboard/guarantors', label: 'Guarantors', icon: Users, roles: ['customer'] },
    { href: '/dashboard/savings', label: 'Savings', icon: Target, roles: ['customer'] },
    { href: '/dashboard/assistant', label: 'AI Assistant', icon: MessageSquare, roles: ['customer', 'loan_officer'] },
    { href: '/dashboard/organizations', label: 'Organizations', icon: Building2, roles: ['admin'] },
    { href: '/dashboard/loan-products', label: 'Products', icon: CreditCard, roles: ['admin'] },
    { href: '/dashboard/settings', label: 'Settings', icon: FileText, roles: ['admin'] },
    { href: '/dashboard/meetings', label: 'Meetings', icon: Users, roles: ['admin', 'field_agent'] },
    { href: '/dashboard/dividends', label: 'Dividends', icon: Target, roles: ['admin', 'field_agent'] },
    { href: '/dashboard/organization', label: 'Organization', icon: Users, roles: ['admin'] },
    { href: '/dashboard/staff', label: 'Staff', icon: Users, roles: ['admin'] },
    { href: '/dashboard/admin-dashboard', label: 'System Stats', icon: BarChart3, roles: ['admin'] },
    { href: '/dashboard/reports', label: 'Reports', icon: FileText, roles: ['admin', 'loan_officer'] },
    { href: '/dashboard/audit-logs', label: 'Audit Logs', icon: ClipboardList, roles: ['admin'] },
    { href: '/dashboard/kyc-review', label: 'KYC Review', icon: FileText, roles: ['loan_officer', 'admin', 'customer_support'] },
    { href: '/dashboard/loan-officer', label: 'Loan Officer', icon: BarChart3, roles: ['loan_officer', 'field_agent'] },
    { href: '/dashboard/field-agent', label: 'Field Agent', icon: MapPin, roles: ['field_agent'] },
    { href: '/dashboard/search', label: 'Search', icon: Search, roles: ['customer', 'loan_officer', 'admin'] },
    { href: '/dashboard/help', label: 'Help', icon: HelpCircle, roles: ['customer', 'loan_officer', 'admin', 'field_agent', 'customer_support', 'auditor'] },
    { href: '/dashboard/notifications', label: 'Notifications', icon: Bell, roles: ['customer', 'loan_officer', 'admin', 'field_agent', 'customer_support', 'auditor'] },
    { href: '/dashboard/profile', label: 'Profile', icon: User, roles: ['customer', 'loan_officer', 'admin', 'field_agent', 'customer_support', 'auditor'] },
  ];

  // Filter nav items based on user role
  const filteredNavItems = navItems.filter(item => 
    !item.roles || item.roles.includes(userProfile?.role as any)
  );

  return (
    <nav className="bg-white border-b border-border shadow-sm">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <Link href="/dashboard" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <span className="text-white font-bold">D</span>
            </div>
            <span className="font-bold text-xl hidden sm:inline">DIPO</span>
          </Link>

          <div className="flex items-center gap-1 overflow-x-auto">
            {filteredNavItems.map(({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground transition-colors whitespace-nowrap"
              >
                <Icon className="w-4 h-4" />
                <span className="hidden sm:inline">{label}</span>
              </Link>
            ))}
          </div>

          <div className="flex items-center gap-4">
            <span className="text-sm text-muted-foreground hidden sm:inline">
              {userProfile?.fullName}
            </span>
            <Link
              href="/dashboard/notifications"
              className="relative p-2 text-muted-foreground hover:text-foreground hover:bg-muted rounded-lg transition-colors"
              title="Notifications"
            >
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
              )}
            </Link>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium bg-destructive/10 text-destructive hover:bg-destructive/20 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}
