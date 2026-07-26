import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Inter, Playfair_Display } from 'next/font/google'
import './globals.css'
import { AuthProvider } from '@/lib/auth-context'
import { NotificationProvider } from '@/lib/notification-context'
import { Toaster } from 'sonner'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' })
const playfair = Playfair_Display({ subsets: ['latin'], variable: '--font-playfair' })

export const metadata: Metadata = {
  title: {
    default: 'DIPO - Building Financial Trust for Everyone in Malawi',
    template: '%s | DIPO - Digital Financial Platform'
  },
  description: 'DIPO is a secure digital financial ecosystem for Malawi that enables individuals, village savings groups (VSLAs), cooperatives, SACCOs, microfinance institutions, banks, and mobile money providers to safely save, borrow, pay, and build a trusted financial identity through AI-powered Trust Scores.',
  keywords: ['DIPO', 'Malawi', 'digital finance', 'financial inclusion', 'trust score', 'VSLA', 'SACCO', 'microfinance', 'mobile money', 'digital identity', 'lending', 'savings', 'AI credit scoring'],
  authors: [{ name: 'DIPO' }],
  creator: 'DIPO',
  publisher: 'DIPO',
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  metadataBase: new URL(process.env.NEXT_PUBLIC_BASE_URL || 'https://dipo.techcure.tech'),
  openGraph: {
    type: 'website',
    locale: 'en_MW',
    url: process.env.NEXT_PUBLIC_BASE_URL || 'https://dipo.techcure.tech',
    title: 'DIPO - Building Financial Trust for Everyone in Malawi',
    description: 'Secure digital financial ecosystem with AI-powered Trust Scores for Malawi. Save, borrow, pay, and build your financial identity.',
    siteName: 'DIPO',
    images: [
      {
        url: '/logo-background.png',
        width: 1200,
        height: 630,
        alt: 'DIPO - Digital Financial Platform for Malawi',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'DIPO - Building Financial Trust for Everyone in Malawi',
    description: 'Secure digital financial ecosystem with AI-powered Trust Scores for Malawi.',
    images: ['/logo-background.png'],
    creator: '@DIPO_Malawi',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  verification: {
    google: process.env.GOOGLE_SITE_VERIFICATION,
  },
  generator: 'DIPO Platform',
  icons: {
    icon: [
      {
        url: '/icon.png',
        media: '(prefers-color-scheme: light)',
      },
      {
        url: '/icon.png',
        media: '(prefers-color-scheme: dark)',
      },
      {
        url: '/icon.png',
        type: 'image/svg+xml',
      },
    ],
    apple: '/icon.png',
  },
  manifest: '/manifest.json',
}

export const viewport: Viewport = {
  colorScheme: 'light dark',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#002D5A' },
    { media: '(prefers-color-scheme: dark)', color: '#002D5A' },
  ],
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className="bg-background">
      <body className={`${inter.variable} ${playfair.variable} font-sans antialiased`} style={{ fontFamily: 'var(--font-inter), system-ui, sans-serif' }}>
        <AuthProvider>
          <NotificationProvider>
            {children}
            <Toaster />
          </NotificationProvider>
        </AuthProvider>
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
