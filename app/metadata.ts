import { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'DIPO - Building Financial Trust for Everyone in Malawi',
  description: 'DIPO is a secure digital financial ecosystem for Malawi that enables individuals, village savings groups (VSLAs), cooperatives, SACCOs, microfinance institutions, banks, and mobile money providers to safely save, borrow, pay, and build a trusted financial identity through AI-powered Trust Scores.',
  keywords: ['DIPO', 'Malawi', 'digital finance', 'financial inclusion', 'trust score', 'VSLA', 'SACCO', 'microfinance', 'mobile money', 'digital identity', 'lending', 'savings', 'AI credit scoring'],
  openGraph: {
    title: 'DIPO - Building Financial Trust for Everyone in Malawi',
    description: 'Secure digital financial ecosystem with AI-powered Trust Scores for Malawi. Save, borrow, pay, and build your financial identity.',
    images: [
      {
        url: '/logo-background.png',
        width: 1200,
        height: 630,
        alt: 'DIPO - Digital Financial Platform for Malawi',
      },
    ],
  },
}
