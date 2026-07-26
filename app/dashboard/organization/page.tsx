'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/lib/auth-context';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Building2, Edit, Users, AlertCircle, Plus, TrendingUp, BarChart3, CreditCard, Wallet } from 'lucide-react';
import { db } from '@/lib/firebase';
import { collection, query, where, getDocs, addDoc, updateDoc, doc, Timestamp, sum, aggregate } from 'firebase/firestore';
import { Organization, organizationTypes, validateOrganization } from '@/lib/organization';

export default function OrganizationPage() {
  const { userProfile, user } = useAuth();
  const router = useRouter();
  const [organization, setOrganization] = useState<Organization | null>(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [staffCount, setStaffCount] = useState(0);
  const [customerCount, setCustomerCount] = useState(0);
  const [stats, setStats] = useState({
    activeLoanCount: 0,
    totalLoansPortfolio: 0,
    averageLoanAmount: 0,
    totalSavings: 0,
    averageTrustScore: 0,
    repaymentRate: 0,
  });
  
  const [formData, setFormData] = useState({
    name: '',
    type: 'microfinance' as const,
    registrationNumber: '',
    description: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    district: '',
    website: '',
  });

  useEffect(() => {
    if (!userProfile || userProfile.role !== 'admin') {
      router.push('/dashboard');
      return;
    }
    loadOrganization();
  }, [user, userProfile, router]);

  const loadOrganization = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const q = query(collection(db, 'organizations'), where('adminId', '==', user.uid));
      const snapshot = await getDocs(q);
      
      if (!snapshot.empty) {
        const orgDoc = snapshot.docs[0];
        const orgData = {
          id: orgDoc.id,
          ...orgDoc.data(),
          createdAt: orgDoc.data().createdAt?.toDate() || new Date(),
          registeredDate: orgDoc.data().registeredDate?.toDate() || new Date(),
          updatedAt: orgDoc.data().updatedAt?.toDate() || new Date(),
        } as Organization;
        
        setOrganization(orgData);
        setFormData({
          name: orgData.name,
          type: orgData.type,
          registrationNumber: orgData.registrationNumber,
          description: orgData.description,
          email: orgData.email,
          phone: orgData.phone,
          address: orgData.address,
          city: orgData.city,
          district: orgData.district,
          website: orgData.website || '',
        });

        // Load staff count
        const staffQuery = query(collection(db, 'users'), 
          where('organizationId', '==', orgData.id),
          where('role', 'in', ['loan_officer', 'field_agent', 'customer_support', 'auditor'])
        );
        const staffSnap = await getDocs(staffQuery);
        setStaffCount(staffSnap.size);

        // Load customer count
        const customerQuery = query(collection(db, 'users'),
          where('organizationId', '==', orgData.id),
          where('role', '==', 'customer')
        );
        const customerSnap = await getDocs(customerQuery);
        setCustomerCount(customerSnap.size);

        // Load loan statistics
        const loansQuery = query(collection(db, 'loans'),
          where('organizationId', '==', orgData.id)
        );
        const loansSnap = await getDocs(loansQuery);
        let activeLoanCount = 0;
        let totalLoans = 0;
        let totalAmount = 0;

        loansSnap.forEach(doc => {
          const loan = doc.data();
          if (loan.status === 'active') activeLoanCount++;
          totalLoans++;
          totalAmount += loan.amount || 0;
        });

        // Load savings statistics
        const savingsGoalsQuery = query(collection(db, 'savings_goals'),
          where('organizationId', '==', orgData.id)
        );
        const savingsSnap = await getDocs(savingsGoalsQuery);
        let totalSavings = 0;
        savingsSnap.forEach(doc => {
          totalSavings += doc.data().amountSaved || 0;
        });

        // Load trust score average
        const trustScoreQuery = query(collection(db, 'trust_scores'),
          where('organizationId', '==', orgData.id)
        );
        const trustSnap = await getDocs(trustScoreQuery);
        let totalScore = 0;
        trustSnap.forEach(doc => {
          totalScore += doc.data().score || 0;
        });
        const avgScore = trustSnap.size > 0 ? Math.round(totalScore / trustSnap.size) : 0;

        // Load repayment statistics
        const repaymentQuery = query(collection(db, 'repayment_schedules'),
          where('organizationId', '==', orgData.id)
        );
        const repaymentSnap = await getDocs(repaymentQuery);
        let completedPayments = 0;
        let totalPayments = 0;
        repaymentSnap.forEach(doc => {
          const installment = doc.data();
          totalPayments++;
          if (installment.status === 'completed') completedPayments++;
        });
        const repaymentRate = totalPayments > 0 ? Math.round((completedPayments / totalPayments) * 100) : 0;

        setStats({
          activeLoanCount,
          totalLoansPortfolio: totalAmount,
          averageLoanAmount: totalLoans > 0 ? Math.round(totalAmount / totalLoans) : 0,
          totalSavings,
          averageTrustScore: avgScore,
          repaymentRate,
        });
      }
    } catch (error) {
      console.error('Error loading organization:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveOrganization = async () => {
    const validation = validateOrganization(formData);
    if (!validation.valid) {
      validation.errors.forEach(err => toast.error(err));
      return;
    }

    setIsSaving(true);
    try {
      if (organization) {
        // Update existing organization
        await updateDoc(doc(db, 'organizations', organization.id), {
          ...formData,
          updatedAt: Timestamp.now(),
        });
        setOrganization(prev => prev ? { ...prev, ...formData } : null);
        toast.success('Organization updated successfully!');
      } else {
        // Create new organization
        const docRef = await addDoc(collection(db, 'organizations'), {
          ...formData,
          adminId: user?.uid,
          staffCount: 0,
          customerCount: 0,
          status: 'active',
          registeredDate: Timestamp.now(),
          createdAt: Timestamp.now(),
          updatedAt: Timestamp.now(),
        });

        const newOrg: Organization = {
          id: docRef.id,
          ...formData,
          adminId: user!.uid,
          staffCount: 0,
          customerCount: 0,
          status: 'active',
          registeredDate: new Date(),
          createdAt: new Date(),
          updatedAt: new Date(),
        };

        setOrganization(newOrg);
        toast.success('Organization created successfully!');
      }
      setIsEditing(false);
    } catch (error: any) {
      toast.error(error.message || 'Failed to save organization');
    } finally {
      setIsSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="animate-spin inline-block w-8 h-8 border-4 border-gray-300 border-t-blue-600 rounded-full"></div>
        <p className="mt-4 text-muted-foreground">Loading organization...</p>
      </div>
    );
  }

  if (userProfile?.role !== 'admin') {
    return (
      <div className="text-center py-12">
        <AlertCircle className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
        <p className="text-muted-foreground">Only admins can manage organizations.</p>
      </div>
    );
  }

  if (!organization && !isEditing) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Organization</h1>
          <p className="text-muted-foreground">Create and manage your organization</p>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
          <Building2 className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
          <h2 className="text-xl font-semibold mb-2">No Organization Yet</h2>
          <p className="text-muted-foreground mb-6">Set up your organization to start managing staff and customers</p>
          <button
            onClick={() => setIsEditing(true)}
            className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition mx-auto"
          >
            <Plus className="w-5 h-5" />
            Create Organization
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Organization</h1>
        <p className="text-muted-foreground">Manage your organization settings</p>
      </div>

      {/* Organization Overview */}
      {organization && !isEditing && (
        <>
          <div className="grid md:grid-cols-4 gap-4">
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <p className="text-sm text-muted-foreground mb-1">Organization</p>
              <h2 className="text-2xl font-bold">{organization.name}</h2>
              <p className="text-xs text-muted-foreground mt-2">{organization.registrationNumber}</p>
            </div>

            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Staff</p>
                  <h2 className="text-2xl font-bold">{staffCount}</h2>
                </div>
                <Users className="w-8 h-8 text-blue-500 opacity-20" />
              </div>
            </div>

            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Customers</p>
                  <h2 className="text-2xl font-bold">{customerCount}</h2>
                </div>
                <Users className="w-8 h-8 text-green-500 opacity-20" />
              </div>
            </div>

            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Avg Trust Score</p>
                  <h2 className="text-2xl font-bold">{stats.averageTrustScore}</h2>
                </div>
                <TrendingUp className="w-8 h-8 text-purple-500 opacity-20" />
              </div>
            </div>
          </div>

          {/* Key Metrics */}
          <div className="grid md:grid-cols-3 gap-4">
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-muted-foreground">Active Loans</span>
                <CreditCard className="w-5 h-5 text-blue-600" />
              </div>
              <p className="text-3xl font-bold">{stats.activeLoanCount}</p>
              <p className="text-xs text-muted-foreground mt-2">Portfolio: MWK {(stats.totalLoansPortfolio / 1000000).toFixed(1)}M</p>
            </div>

            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-muted-foreground">Avg Loan Amount</span>
                <BarChart3 className="w-5 h-5 text-green-600" />
              </div>
              <p className="text-3xl font-bold">MWK {(stats.averageLoanAmount / 1000).toFixed(0)}K</p>
              <p className="text-xs text-muted-foreground mt-2">Per customer</p>
            </div>

            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-muted-foreground">Repayment Rate</span>
                <BarChart3 className="w-5 h-5 text-orange-600" />
              </div>
              <p className="text-3xl font-bold">{stats.repaymentRate}%</p>
              <p className="text-xs text-muted-foreground mt-2">On schedule</p>
            </div>
          </div>

          {/* Savings Overview */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold mb-2">Total Savings</h3>
                <p className="text-3xl font-bold text-green-600">MWK {(stats.totalSavings / 1000000).toFixed(1)}M</p>
                <p className="text-xs text-muted-foreground mt-2">Across all savings groups and goals</p>
              </div>
              <Wallet className="w-12 h-12 text-green-500 opacity-20" />
            </div>
          </div>
        </>
      )}

      {/* Organization Form */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-semibold">Organization Details</h2>
          {!isEditing && (
            <button
              onClick={() => setIsEditing(true)}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition"
            >
              <Edit className="w-4 h-4" />
              Edit
            </button>
          )}
        </div>

        {!isEditing ? (
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <p className="text-xs text-muted-foreground mb-1">Organization Type</p>
              <p className="font-medium">
                {organizationTypes.find(t => t.value === organization?.type)?.label}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-1">Status</p>
              <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${
                organization?.status === 'active'
                  ? 'bg-green-100 text-green-800'
                  : 'bg-red-100 text-red-800'
              }`}>
                {organization?.status.charAt(0).toUpperCase() + organization?.status.slice(1)}
              </span>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-1">Email</p>
              <p className="font-medium">{organization?.email}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-1">Phone</p>
              <p className="font-medium">{organization?.phone}</p>
            </div>
            <div className="md:col-span-2">
              <p className="text-xs text-muted-foreground mb-1">Description</p>
              <p className="font-medium">{organization?.description}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-1">Address</p>
              <p className="font-medium">{organization?.address}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-1">City</p>
              <p className="font-medium">{organization?.city}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-1">District</p>
              <p className="font-medium">{organization?.district}</p>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">Organization Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="input w-full"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Type</label>
                <select
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value as any })}
                  className="input w-full"
                >
                  {organizationTypes.map(t => (
                    <option key={t.value} value={t.value}>{t.label}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Registration Number</label>
                <input
                  type="text"
                  value={formData.registrationNumber}
                  onChange={(e) => setFormData({ ...formData, registrationNumber: e.target.value })}
                  className="input w-full"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Email</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="input w-full"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Phone</label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="input w-full"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Website</label>
                <input
                  type="url"
                  value={formData.website}
                  onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                  className="input w-full"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Description</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={3}
                className="input w-full"
              />
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">Address</label>
                <input
                  type="text"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  className="input w-full"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">City</label>
                <input
                  type="text"
                  value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  className="input w-full"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">District</label>
                <input
                  type="text"
                  value={formData.district}
                  onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                  className="input w-full"
                />
              </div>
            </div>

            <div className="flex gap-2 pt-4">
              <button
                onClick={handleSaveOrganization}
                disabled={isSaving}
                className="flex-1 button-primary"
              >
                {isSaving ? 'Saving...' : 'Save Organization'}
              </button>
              <button
                onClick={() => setIsEditing(false)}
                className="flex-1 button-secondary"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
