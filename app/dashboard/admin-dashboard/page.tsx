'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/lib/auth-context';
import { useRouter } from 'next/navigation';
import { db } from '@/lib/firebase';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { BarChart3, Users, Building2, TrendingUp, AlertCircle, Activity, PieChart } from 'lucide-react';

export default function AdminDashboardPage() {
  const { userProfile } = useAuth();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalOrganizations: 0,
    totalUsers: 0,
    totalCustomers: 0,
    totalStaff: 0,
    totalLoans: 0,
    activeLoans: 0,
    totalLoanPortfolio: 0,
    totalSavings: 0,
    averageTrustScore: 0,
    platformRepaymentRate: 0,
    kycPendingCount: 0,
    suspendedAccounts: 0,
  });

  useEffect(() => {
    if (userProfile?.role !== 'admin') {
      router.push('/dashboard');
      return;
    }
    loadDashboardData();
  }, [userProfile, router]);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      // Get all organizations
      const orgsSnap = await getDocs(collection(db, 'organizations'));
      const totalOrgs = orgsSnap.size;

      // Get all users
      const usersSnap = await getDocs(collection(db, 'users'));
      const totalUsers = usersSnap.size;
      
      let totalCustomers = 0;
      let totalStaff = 0;
      let suspendedCount = 0;

      usersSnap.forEach(doc => {
        const user = doc.data();
        if (user.role === 'customer') totalCustomers++;
        else if (user.role !== 'customer') totalStaff++;
        if (user.status === 'suspended') suspendedCount++;
      });

      // Get all loans
      const loansSnap = await getDocs(collection(db, 'loans'));
      let totalLoans = 0;
      let activeLoans = 0;
      let totalPortfolio = 0;

      loansSnap.forEach(doc => {
        const loan = doc.data();
        totalLoans++;
        if (loan.status === 'active') activeLoans++;
        totalPortfolio += loan.amount || 0;
      });

      // Get all savings
      const savingsSnap = await getDocs(collection(db, 'savings_goals'));
      let totalSavings = 0;
      savingsSnap.forEach(doc => {
        totalSavings += doc.data().amountSaved || 0;
      });

      // Get average trust score
      const trustScoreSnap = await getDocs(collection(db, 'trust_scores'));
      let totalScore = 0;
      trustScoreSnap.forEach(doc => {
        totalScore += doc.data().score || 0;
      });
      const avgScore = trustScoreSnap.size > 0 ? Math.round(totalScore / trustScoreSnap.size) : 0;

      // Get repayment rate
      const repaymentSnap = await getDocs(collection(db, 'repayment_schedules'));
      let completedPayments = 0;
      let totalPayments = 0;
      repaymentSnap.forEach(doc => {
        totalPayments++;
        if (doc.data().status === 'completed') completedPayments++;
      });
      const repaymentRate = totalPayments > 0 ? Math.round((completedPayments / totalPayments) * 100) : 0;

      // Get pending KYC
      const kycQuery = query(collection(db, 'users'), where('kycStatus', '==', 'pending'));
      const kycSnap = await getDocs(kycQuery);

      setStats({
        totalOrganizations: totalOrgs,
        totalUsers,
        totalCustomers,
        totalStaff,
        totalLoans,
        activeLoans,
        totalLoanPortfolio: totalPortfolio,
        totalSavings,
        averageTrustScore: avgScore,
        platformRepaymentRate: repaymentRate,
        kycPendingCount: kycSnap.size,
        suspendedAccounts: suspendedCount,
      });
    } catch (error) {
      console.error('Error loading admin dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  if (userProfile?.role !== 'admin') {
    return (
      <div className="text-center py-12">
        <AlertCircle className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
        <p className="text-muted-foreground">Only platform admins can access this dashboard.</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="animate-spin inline-block w-8 h-8 border-4 border-gray-300 border-t-blue-600 rounded-full"></div>
        <p className="mt-4 text-muted-foreground">Loading dashboard...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Platform Administration</h1>
        <p className="text-muted-foreground">System-wide statistics and monitoring</p>
      </div>

      {/* Top KPIs */}
      <div className="grid md:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-muted-foreground">Organizations</span>
            <Building2 className="w-5 h-5 text-blue-600" />
          </div>
          <p className="text-3xl font-bold">{stats.totalOrganizations}</p>
          <p className="text-xs text-muted-foreground mt-2">Active organizations</p>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-muted-foreground">Total Users</span>
            <Users className="w-5 h-5 text-green-600" />
          </div>
          <p className="text-3xl font-bold">{stats.totalUsers}</p>
          <p className="text-xs text-muted-foreground mt-2">{stats.totalCustomers} customers, {stats.totalStaff} staff</p>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-muted-foreground">Active Loans</span>
            <TrendingUp className="w-5 h-5 text-purple-600" />
          </div>
          <p className="text-3xl font-bold">{stats.activeLoans}</p>
          <p className="text-xs text-muted-foreground mt-2">MWK {(stats.totalLoanPortfolio / 1000000).toFixed(1)}M portfolio</p>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-muted-foreground">Repayment Rate</span>
            <Activity className="w-5 h-5 text-orange-600" />
          </div>
          <p className="text-3xl font-bold">{stats.platformRepaymentRate}%</p>
          <p className="text-xs text-muted-foreground mt-2">On-schedule payments</p>
        </div>
      </div>

      {/* System Health */}
      <div className="grid md:grid-cols-3 gap-4">
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h3 className="text-lg font-semibold mb-4">Loan Statistics</h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">Total Loans</span>
              <span className="font-bold">{stats.totalLoans}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">Active Loans</span>
              <span className="font-bold">{stats.activeLoans}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">Portfolio Value</span>
              <span className="font-bold">MWK {(stats.totalLoanPortfolio / 1000000).toFixed(1)}M</span>
            </div>
            <div className="flex justify-between items-center pt-3 border-t">
              <span className="text-sm text-muted-foreground">Default Rate</span>
              <span className="font-bold text-red-600">{100 - stats.platformRepaymentRate}%</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h3 className="text-lg font-semibold mb-4">User Statistics</h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">Total Users</span>
              <span className="font-bold">{stats.totalUsers}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">Customers</span>
              <span className="font-bold">{stats.totalCustomers}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">Staff</span>
              <span className="font-bold">{stats.totalStaff}</span>
            </div>
            <div className="flex justify-between items-center pt-3 border-t">
              <span className="text-sm text-muted-foreground">Suspended</span>
              <span className="font-bold text-yellow-600">{stats.suspendedAccounts}</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h3 className="text-lg font-semibold mb-4">System Status</h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">Avg Trust Score</span>
              <span className="font-bold">{stats.averageTrustScore}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">Total Savings</span>
              <span className="font-bold">MWK {(stats.totalSavings / 1000000).toFixed(1)}M</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">KYC Pending</span>
              <span className="font-bold text-yellow-600">{stats.kycPendingCount}</span>
            </div>
            <div className="flex justify-between items-center pt-3 border-t">
              <span className="text-sm text-muted-foreground">Organizations</span>
              <span className="font-bold">{stats.totalOrganizations}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Alerts */}
      {(stats.kycPendingCount > 0 || stats.suspendedAccounts > 0) && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <h3 className="font-semibold text-yellow-900 mb-3">System Alerts</h3>
          <ul className="space-y-2 text-sm text-yellow-800">
            {stats.kycPendingCount > 0 && (
              <li>- {stats.kycPendingCount} customers pending KYC verification</li>
            )}
            {stats.suspendedAccounts > 0 && (
              <li>- {stats.suspendedAccounts} accounts suspended</li>
            )}
          </ul>
        </div>
      )}
    </div>
  );
}
