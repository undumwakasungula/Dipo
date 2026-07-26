'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import Link from 'next/link';
import { Wallet, Lock, TrendingUp, Users, Zap, ArrowRight } from 'lucide-react';

export default function HomePage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user) {
      router.push('/dashboard');
    }
  }, [user, loading, router]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50">
      {/* Navigation */}
      <nav className="bg-white border-b border-border">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <span className="text-white font-bold">D</span>
            </div>
            <span className="font-bold text-xl">DIPO</span>
          </Link>
          <div className="flex items-center gap-4">
            <Link
              href="/auth/login"
              className="text-muted-foreground hover:text-foreground transition-colors"
            >
              Sign In
            </Link>
            <Link href="/auth/signup" className="button-primary">
              Get Started
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-20">
        <div className="max-w-4xl mx-auto text-center space-y-8">
          <div>
            <h1 className="text-5xl md:text-6xl font-bold mb-4 text-balance">
              Your Digital Financial Identity
            </h1>
            <p className="text-xl text-muted-foreground mb-8 text-balance max-w-2xl mx-auto">
              DIPO empowers Malawians with financial inclusion through digital identity, secure wallets, and AI-powered credit scoring
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/auth/signup" className="button-primary px-8 py-3 text-lg flex items-center justify-center gap-2">
              Start Free <ArrowRight className="w-5 h-5" />
            </Link>
            <Link
              href="/auth/login"
              className="button-outline px-8 py-3 text-lg flex items-center justify-center gap-2"
            >
              Sign In
            </Link>
          </div>
        </div>

        {/* Hero Image */}
        <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-xl shadow-lg p-6 border border-border">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
              <Wallet className="w-6 h-6 text-primary" />
            </div>
            <h3 className="font-bold text-lg mb-2">Digital Wallet</h3>
            <p className="text-muted-foreground">
              Secure and accessible wallets for everyday financial transactions
            </p>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6 border border-border">
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4">
              <Lock className="w-6 h-6 text-secondary" />
            </div>
            <h3 className="font-bold text-lg mb-2">KYC Verification</h3>
            <p className="text-muted-foreground">
              Simple identity verification to unlock platform access
            </p>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6 border border-border">
            <div className="w-12 h-12 bg-cyan-100 rounded-lg flex items-center justify-center mb-4">
              <TrendingUp className="w-6 h-6 text-accent" />
            </div>
            <h3 className="font-bold text-lg mb-2">AI Trust Score</h3>
            <p className="text-muted-foreground">
              Build credit through savings and transactions
            </p>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="bg-white py-20 border-t border-border">
        <div className="container mx-auto px-4">
          <h2 className="text-4xl font-bold text-center mb-16">Key Features</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                icon: Wallet,
                title: 'Multi-Wallet Support',
                description:
                  'Send and receive money with integrated Airtel Money and bank transfers',
              },
              {
                icon: Lock,
                title: 'BioPay Authentication',
                description: 'Secure transactions with biometric authentication',
              },
              {
                icon: TrendingUp,
                title: 'Automated Credit Scoring',
                description:
                  'AI-powered trust scores based on savings and repayment history',
              },
              {
                icon: Users,
                title: 'Savings Groups',
                description:
                  'Create and manage community savings circles and SACCOs',
              },
              {
                icon: Zap,
                title: 'Instant Loans',
                description:
                  'Access loans instantly based on your trust score and savings history',
              },
              {
                icon: Users,
                title: 'AI Assistant',
                description:
                  'Personalized financial advice and guidance in your language',
              },
            ].map((feature, index) => {
              const Icon = feature.icon;
              return (
                <div key={index} className="space-y-4">
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                    <Icon className="w-6 h-6 text-primary" />
                  </div>
                  <h3 className="font-bold text-lg">{feature.title}</h3>
                  <p className="text-muted-foreground">{feature.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="container mx-auto px-4 py-20">
        <div className="bg-gradient-to-r from-primary to-secondary rounded-2xl p-12 text-white text-center space-y-6">
          <h2 className="text-4xl font-bold">Ready to Take Control?</h2>
          <p className="text-lg opacity-90 max-w-2xl mx-auto">
            Join thousands of Malawians building their financial future with DIPO
          </p>
          <Link href="/auth/signup" className="inline-block bg-white text-primary font-bold px-8 py-3 rounded-lg hover:bg-gray-100 transition-colors">
            Get Started Today
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white border-t border-border py-12">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
            <div>
              <h4 className="font-bold mb-4">DIPO</h4>
              <p className="text-sm text-muted-foreground">
                Digital Identity & Financial Platform
              </p>
            </div>
            <div>
              <h4 className="font-bold mb-4">Product</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>
                  <Link href="#" className="hover:text-foreground">
                    Features
                  </Link>
                </li>
                <li>
                  <Link href="#" className="hover:text-foreground">
                    Pricing
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-4">Company</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>
                  <Link href="#" className="hover:text-foreground">
                    About
                  </Link>
                </li>
                <li>
                  <Link href="#" className="hover:text-foreground">
                    Contact
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-4">Legal</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>
                  <Link href="#" className="hover:text-foreground">
                    Privacy
                  </Link>
                </li>
                <li>
                  <Link href="#" className="hover:text-foreground">
                    Terms
                  </Link>
                </li>
              </ul>
            </div>
          </div>
          <div className="border-t border-border pt-8 text-center text-sm text-muted-foreground">
            <p>&copy; 2024 DIPO. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
