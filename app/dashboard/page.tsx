'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { db } from '@/lib/firebase';
import { doc, getDoc, onSnapshot, where, query, collection } from 'firebase/firestore';
import { Wallet, TrendingUp, Eye, EyeOff } from 'lucide-react';

export default function DashboardPage() {
  const { user, userProfile } = useAuth();
  const [walletData, setWalletData] = useState<any>(null);
  const [trustScore, setTrustScore] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showBalance, setShowBalance] = useState(true);

  // useEffect(() => {
  //   // if (!user) return;

  //   let unsubscribeWallet: (() => void) | null = null;
  //   let unsubscribeTrust: (() => void) | null = null;

  //   try {
  //     // Real-time wallet listener
  //     const walletRef = doc(db, 'wallets', user.uid);
  //     unsubscribeWallet = onSnapshot(walletRef, (doc) => {
  //       if (doc.exists()) {
  //         setWalletData(doc.data());
  //       }
  //     });

  //     // Real-time trust score listener
  //     const scoreRef = doc(db, 'trust_scores', user.uid);
  //     unsubscribeTrust = onSnapshot(scoreRef, (doc) => {
  //       if (doc.exists()) {
  //         setTrustScore(doc.data());
  //       }
  //     });

  //     setLoading(false);
  //   } catch (error) {
  //     console.error('Error setting up real-time listeners:', error);
  //     setLoading(false);
  //   }

  //   return () => {
  //     if (unsubscribeWallet) unsubscribeWallet();
  //     if (unsubscribeTrust) unsubscribeTrust();
  //   };
  // }, [user]);

  const balance = walletData?.balance || 0;
  const score = trustScore?.score || 0;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold mb-2">Welcome back, {userProfile?.fullName}</h1>
        <p className="text-muted-foreground">DIPO ID: {user?.uid?.substring(0, 12).toUpperCase()}</p>
      </div>

      {/* Main Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Wallet Card */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="card-title">Wallet Balance</h3>
            <button
              onClick={() => setShowBalance(!showBalance)}
              className="p-2 hover:bg-muted rounded-lg transition-colors"
            >
              {showBalance ? (
                <Eye className="w-4 h-4 text-muted-foreground" />
              ) : (
                <EyeOff className="w-4 h-4 text-muted-foreground" />
              )}
            </button>
          </div>
          <div className="flex items-end gap-2">
            <Wallet className="w-8 h-8 text-primary" />
            <div>
              <p className="text-3xl font-bold">
                {showBalance ? `MWK ${balance.toLocaleString()}` : '••••••'}
              </p>
              <p className="text-sm text-muted-foreground">Available balance</p>
            </div>
          </div>
        </div>

        {/* AI Trust Score Card */}
        <div className="card">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="w-5 h-5 text-secondary" />
            <h3 className="card-title">AI Trust Score</h3>
          </div>
          <div>
            <div className="flex items-center gap-2 mb-2">
              <div className="flex-1 bg-muted rounded-full h-2 overflow-hidden">
                <div
                  className="bg-secondary h-full transition-all"
                  style={{ width: `${(score / 1000) * 100}%` }}
                ></div>
              </div>
              <span className="text-2xl font-bold">{score.toLocaleString()}</span>
            </div>
            <p className="text-sm text-muted-foreground">
              Based on savings history & repayment record
            </p>
          </div>
        </div>

        {/* KYC Status Card */}
        <div className="card">
          <h3 className="card-title mb-4">KYC Status</h3>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Verification Status</span>
              <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                userProfile?.kycStatus === 'verified'
                  ? 'bg-green-100 text-green-800'
                  : userProfile?.kycStatus === 'pending'
                  ? 'bg-yellow-100 text-yellow-800'
                  : 'bg-red-100 text-red-800'
              }`}>
                {userProfile?.kycStatus === 'verified' ? 'Verified' : userProfile?.kycStatus === 'pending' ? 'Pending' : 'Rejected'}
              </span>
            </div>
            {userProfile?.kycStatus !== 'verified' && (
              <a
                href="/dashboard/kyc"
                className="block text-center mt-4 px-4 py-2 rounded-lg bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition-colors"
              >
                Complete KYC
              </a>
            )}
          </div>
        </div>

        {/* Recent Activity Card */}
        <div className="card col-span-1 md:col-span-2 lg:col-span-3">
          <h3 className="card-title mb-4">Quick Links</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <a
              href="/dashboard/wallet"
              className="p-4 rounded-lg border border-border hover:bg-muted transition-colors text-center"
            >
              <p className="font-medium text-primary">Send Money</p>
              <p className="text-xs text-muted-foreground mt-1">Transfer funds</p>
            </a>
            <a
              href="/dashboard/loans"
              className="p-4 rounded-lg border border-border hover:bg-muted transition-colors text-center"
            >
              <p className="font-medium text-primary">Apply for Loan</p>
              <p className="text-xs text-muted-foreground mt-1">Get a loan</p>
            </a>
            <a
              href="/dashboard/savings"
              className="p-4 rounded-lg border border-border hover:bg-muted transition-colors text-center"
            >
              <p className="font-medium text-primary">Savings Goals</p>
              <p className="text-xs text-muted-foreground mt-1">Create goals</p>
            </a>
            <a
              href="/dashboard/assistant"
              className="p-4 rounded-lg border border-border hover:bg-muted transition-colors text-center"
            >
              <p className="font-medium text-primary">AI Assistant</p>
              <p className="text-xs text-muted-foreground mt-1">Get advice</p>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
