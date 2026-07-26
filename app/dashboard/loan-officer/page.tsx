'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/lib/auth-context';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import {
  ClipboardList,
  CheckCircle,
  XCircle,
  AlertCircle,
  Eye,
  ChevronDown,
  TrendingUp,
  User,
  DollarSign,
} from 'lucide-react';
import { db } from '@/lib/firebase';
import { collection, query, where, getDocs, updateDoc, doc, Timestamp } from 'firebase/firestore';
import { calculateTrustScore } from '@/lib/trust-score';
import { generateRepaymentSchedule } from '@/lib/loan-repayment';
import { setDoc, collection as getCollection } from 'firebase/firestore';

interface LoanApplication {
  id: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  loanAmount: number;
  loanTerm: number;
  loanType: string;
  purpose: string;
  trustScore?: number;
  status: 'submitted' | 'under_review' | 'approved' | 'rejected' | 'cancelled';
  reviewerNotes?: string;
  rejectionReason?: string;
  createdAt: Date;
  reviewedAt?: Date;
}

interface CustomerData {
  id: string;
  fullName: string;
  email: string;
  phone?: string;
  dipoId?: string;
  kycStatus?: string;
  trustScore?: number;
  walletBalance?: number;
}

export default function LoanOfficerPage() {
  const { userProfile, user } = useAuth();
  const router = useRouter();
  const [applications, setApplications] = useState<LoanApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedApp, setSelectedApp] = useState<LoanApplication | null>(null);
  const [customerData, setCustomerData] = useState<CustomerData | null>(null);
  const [reviewing, setReviewing] = useState(false);
  const [reviewNotes, setReviewNotes] = useState('');
  const [rejectionReason, setRejectionReason] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');

  const loanOfficerRoles = ['loan_officer', 'field_agent'];

  useEffect(() => {
    if (!userProfile || !loanOfficerRoles.includes(userProfile.role)) {
      router.push('/dashboard');
      return;
    }
    loadApplications();
  }, [user, userProfile, router, filterStatus]);

  const loadApplications = async () => {
    if (!user) return;
    setLoading(true);
    try {
      let q;
      if (filterStatus === 'all') {
        q = query(collection(db, 'loan_applications'), where('status', 'in', ['submitted', 'under_review', 'approved', 'rejected']));
      } else {
        q = query(collection(db, 'loan_applications'), where('status', '==', filterStatus));
      }

      const snapshot = await getDocs(q);
      const apps = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate() || new Date(),
        reviewedAt: doc.data().reviewedAt?.toDate(),
      } as LoanApplication));

      setApplications(apps.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime()));
    } catch (error) {
      console.error('Error loading applications:', error);
      toast.error('Failed to load applications');
    } finally {
      setLoading(false);
    }
  };

  const handleViewApplication = async (app: LoanApplication) => {
    setSelectedApp(app);
    setReviewNotes('');
    setRejectionReason('');

    // Load customer data
    try {
      const userDoc = await getDocs(query(collection(db, 'users'), where('id', '==', app.customerId)));
      if (!userDoc.empty) {
        const userData = userDoc.docs[0].data();
        setCustomerData({
          id: app.customerId,
          fullName: userData.fullName,
          email: userData.email,
          phone: userData.phone,
          dipoId: userData.dipoId,
          kycStatus: userData.kycStatus,
          trustScore: userData.trustScore,
          walletBalance: userData.walletBalance,
        });
      }
    } catch (error) {
      console.error('Error loading customer data:', error);
    }
  };

  const handleApproveLoan = async () => {
    if (!selectedApp) return;
    if (!reviewNotes.trim()) {
      toast.error('Please add review notes');
      return;
    }

    setReviewing(true);
    try {
      // Update application status
      await updateDoc(doc(db, 'loan_applications', selectedApp.id), {
        status: 'approved',
        reviewerNotes: reviewNotes,
        reviewedBy: user?.uid,
        reviewedAt: Timestamp.now(),
      });

      // Create loan record with disbursed date
      const disbursedDate = new Date();
      const maturityDate = new Date();
      maturityDate.setMonth(maturityDate.getMonth() + (selectedApp.loanTerm || 12));

      const loanRef = doc(getCollection(db, 'loans'));
      await setDoc(loanRef, {
        userId: selectedApp.customerId,
        productId: selectedApp.loanType || 'standard',
        amount: selectedApp.loanAmount,
        principalBalance: selectedApp.loanAmount,
        interestRate: 12, // Default 12% annual interest
        repaymentPeriod: selectedApp.loanTerm || 12,
        disbursedDate: Timestamp.fromDate(disbursedDate),
        maturityDate: Timestamp.fromDate(maturityDate),
        status: 'active',
        totalRepaid: 0,
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
      });

      // Generate repayment schedule
      const schedule = generateRepaymentSchedule(
        loanRef.id,
        selectedApp.loanAmount,
        12,
        selectedApp.loanTerm || 12,
        disbursedDate
      );

      // Store schedule in Firestore
      for (const installment of schedule) {
        await setDoc(doc(getCollection(db, 'repayment_schedules')), {
          loanId: loanRef.id,
          dueDate: Timestamp.fromDate(installment.dueDate),
          installmentNumber: installment.installmentNumber,
          amount: installment.amount,
          principalAmount: installment.principalAmount,
          interestAmount: installment.interestAmount,
          status: 'pending',
          paidAmount: 0,
          createdAt: Timestamp.now(),
        });
      }

      toast.success('Loan application approved and schedule created!');
      setSelectedApp(null);
      loadApplications();
    } catch (error: any) {
      console.error('Error approving loan:', error);
      toast.error(error.message || 'Failed to approve application');
    } finally {
      setReviewing(false);
    }
  };

  const handleRejectLoan = async () => {
    if (!selectedApp) return;
    if (!rejectionReason.trim()) {
      toast.error('Please provide a rejection reason');
      return;
    }

    setReviewing(true);
    try {
      await updateDoc(doc(db, 'loan_applications', selectedApp.id), {
        status: 'rejected',
        rejectionReason: rejectionReason,
        reviewerNotes: reviewNotes,
        reviewedBy: user?.uid,
        reviewedAt: Timestamp.now(),
      });

      toast.success('Loan application rejected');
      setSelectedApp(null);
      loadApplications();
    } catch (error: any) {
      toast.error(error.message || 'Failed to reject application');
    } finally {
      setReviewing(false);
    }
  };

  const handleMarkUnderReview = async (appId: string) => {
    try {
      await updateDoc(doc(db, 'loan_applications', appId), {
        status: 'under_review',
        updatedAt: Timestamp.now(),
      });
      toast.success('Application status updated');
      loadApplications();
    } catch (error: any) {
      toast.error(error.message || 'Failed to update status');
    }
  };

  const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case 'submitted':
        return 'bg-blue-100 text-blue-800';
      case 'under_review':
        return 'bg-yellow-100 text-yellow-800';
      case 'approved':
        return 'bg-green-100 text-green-800';
      case 'rejected':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'approved':
        return <CheckCircle className="w-5 h-5 text-green-600" />;
      case 'rejected':
        return <XCircle className="w-5 h-5 text-red-600" />;
      case 'under_review':
        return <AlertCircle className="w-5 h-5 text-yellow-600" />;
      default:
        return <ClipboardList className="w-5 h-5 text-blue-600" />;
    }
  };

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="animate-spin inline-block w-8 h-8 border-4 border-gray-300 border-t-blue-600 rounded-full"></div>
        <p className="mt-4 text-muted-foreground">Loading applications...</p>
      </div>
    );
  }

  if (!loanOfficerRoles.includes(userProfile?.role as string)) {
    return (
      <div className="text-center py-12">
        <AlertCircle className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
        <p className="text-muted-foreground">Access denied. Loan officer role required.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Loan Applications</h1>
        <p className="text-muted-foreground">Review and process loan applications</p>
      </div>

      {/* Statistics */}
      <div className="grid md:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <p className="text-xs text-muted-foreground mb-1">Pending</p>
          <h3 className="text-2xl font-bold">
            {applications.filter(a => a.status === 'submitted').length}
          </h3>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <p className="text-xs text-muted-foreground mb-1">Under Review</p>
          <h3 className="text-2xl font-bold">
            {applications.filter(a => a.status === 'under_review').length}
          </h3>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <p className="text-xs text-muted-foreground mb-1">Approved</p>
          <h3 className="text-2xl font-bold text-green-600">
            {applications.filter(a => a.status === 'approved').length}
          </h3>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <p className="text-xs text-muted-foreground mb-1">Rejected</p>
          <h3 className="text-2xl font-bold text-red-600">
            {applications.filter(a => a.status === 'rejected').length}
          </h3>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Applications List */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold">Applications</h2>
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="input text-sm"
              >
                <option value="all">All Status</option>
                <option value="submitted">Submitted</option>
                <option value="under_review">Under Review</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>

            {applications.length === 0 ? (
              <div className="text-center py-8">
                <ClipboardList className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
                <p className="text-muted-foreground">No applications found</p>
              </div>
            ) : (
              <div className="space-y-2">
                {applications.map(app => (
                  <button
                    key={app.id}
                    onClick={() => handleViewApplication(app)}
                    className={`w-full text-left p-4 rounded-lg border-2 transition ${
                      selectedApp?.id === app.id
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          {getStatusIcon(app.status)}
                          <h3 className="font-semibold">{app.customerName}</h3>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          MWK {app.loanAmount.toLocaleString()} • {app.loanTerm} months
                        </p>
                      </div>
                      <span className={`text-xs px-2 py-1 rounded-full font-medium ${getStatusBadgeColor(app.status)}`}>
                        {app.status.replace('_', ' ')}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Application Details */}
        {selectedApp && (
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg border border-gray-200 p-6 sticky top-20">
              <h2 className="text-lg font-semibold mb-4">Application Details</h2>

              {/* Loan Info */}
              <div className="space-y-3 mb-4 pb-4 border-b">
                <div>
                  <p className="text-xs text-muted-foreground">Loan Amount</p>
                  <p className="font-semibold">MWK {selectedApp.loanAmount.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Term</p>
                  <p className="font-semibold">{selectedApp.loanTerm} months</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Type</p>
                  <p className="font-semibold">{selectedApp.loanType}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Purpose</p>
                  <p className="font-semibold">{selectedApp.purpose}</p>
                </div>
              </div>

              {/* Customer Info */}
              {customerData && (
                <div className="space-y-3 mb-4 pb-4 border-b">
                  <div>
                    <p className="text-xs text-muted-foreground">DIPO ID</p>
                    <p className="font-semibold text-sm">{customerData.dipoId}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">KYC Status</p>
                    <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                      customerData.kycStatus === 'verified'
                        ? 'bg-green-100 text-green-800'
                        : 'bg-yellow-100 text-yellow-800'
                    }`}>
                      {customerData.kycStatus}
                    </span>
                  </div>
                  {customerData.trustScore !== undefined && (
                    <div>
                      <p className="text-xs text-muted-foreground">Trust Score</p>
                      <p className="font-semibold flex items-center gap-1">
                        <TrendingUp className="w-4 h-4" />
                        {customerData.trustScore}
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* Review Section */}
              {selectedApp.status !== 'approved' && selectedApp.status !== 'rejected' && (
                <div className="space-y-3">
                  {selectedApp.status === 'submitted' && (
                    <button
                      onClick={() => handleMarkUnderReview(selectedApp.id)}
                      className="w-full px-4 py-2 bg-yellow-100 text-yellow-800 rounded hover:bg-yellow-200 transition font-medium text-sm"
                    >
                      Mark as Under Review
                    </button>
                  )}

                  <div>
                    <label className="block text-sm font-medium mb-1">Review Notes</label>
                    <textarea
                      value={reviewNotes}
                      onChange={(e) => setReviewNotes(e.target.value)}
                      placeholder="Add your review notes..."
                      rows={3}
                      className="input w-full text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1">Rejection Reason (if applicable)</label>
                    <textarea
                      value={rejectionReason}
                      onChange={(e) => setRejectionReason(e.target.value)}
                      placeholder="Explain why you're rejecting this application..."
                      rows={2}
                      className="input w-full text-sm"
                    />
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={handleApproveLoan}
                      disabled={reviewing}
                      className="flex-1 px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 transition font-medium text-sm disabled:opacity-50"
                    >
                      {reviewing ? 'Processing...' : 'Approve'}
                    </button>
                    <button
                      onClick={handleRejectLoan}
                      disabled={reviewing}
                      className="flex-1 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition font-medium text-sm disabled:opacity-50"
                    >
                      {reviewing ? 'Processing...' : 'Reject'}
                    </button>
                  </div>
                </div>
              )}

              {(selectedApp.status === 'approved' || selectedApp.status === 'rejected') && (
                <div className="bg-gray-50 rounded-lg p-3 space-y-2">
                  <p className="text-xs text-muted-foreground">Status: {selectedApp.status.toUpperCase()}</p>
                  {selectedApp.reviewerNotes && (
                    <div>
                      <p className="text-xs text-muted-foreground">Notes</p>
                      <p className="text-sm">{selectedApp.reviewerNotes}</p>
                    </div>
                  )}
                  {selectedApp.rejectionReason && (
                    <div>
                      <p className="text-xs text-muted-foreground">Rejection Reason</p>
                      <p className="text-sm">{selectedApp.rejectionReason}</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
