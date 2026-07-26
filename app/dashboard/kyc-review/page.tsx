'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { useRouter } from 'next/navigation';
import { db } from '@/lib/firebase';
import {
  collection,
  query,
  where,
  getDocs,
  doc,
  updateDoc,
  Timestamp,
  getDoc,
} from 'firebase/firestore';
import {
  CheckCircle,
  XCircle,
  AlertCircle,
  FileText,
  Eye,
  Download,
  Clock,
} from 'lucide-react';
import { toast } from 'sonner';

interface KYCDocument {
  id: string;
  documentType: string;
  fileName: string;
  url: string;
  uploadedAt: Date;
}

interface KYCReview {
  id: string;
  userId: string;
  customerName: string;
  dipoId: string;
  email: string;
  phone?: string;
  documents: KYCDocument[];
  status: 'pending' | 'verified' | 'rejected';
  kycStatus: 'pending' | 'verified' | 'rejected';
  submittedAt: Date;
  reviewedAt?: Date;
  rejectionReason?: string;
  reviewNotes?: string;
}

const REJECTION_REASONS = [
  'Document not legible',
  'Expired document',
  'Document does not match customer details',
  'Incomplete documents',
  'Suspected fraudulent document',
  'Duplicate submission',
  'Other',
];

export default function KYCReviewPage() {
  const { userProfile, user } = useAuth();
  const router = useRouter();
  const [reviews, setReviews] = useState<KYCReview[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedReview, setSelectedReview] = useState<KYCReview | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>('pending');
  const [reviewing, setReviewing] = useState(false);
  const [reviewNotes, setReviewNotes] = useState('');
  const [rejectionReason, setRejectionReason] = useState('');
  const [otherReason, setOtherReason] = useState('');
  const [previewDocument, setPreviewDocument] = useState<KYCDocument | null>(null);

  const kycOfficerRoles = ['loan_officer', 'admin', 'customer_support'];

  useEffect(() => {
    if (!userProfile || !kycOfficerRoles.includes(userProfile.role)) {
      router.push('/dashboard');
      return;
    }
    loadReviews();
  }, [userProfile, router, filterStatus]);

  const loadReviews = async () => {
    setLoading(true);
    try {
      let q;
      if (filterStatus === 'all') {
        q = query(collection(db, 'kyc_documents'), where('status', 'in', ['pending', 'verified', 'rejected']));
      } else {
        q = query(collection(db, 'kyc_documents'), where('status', '==', filterStatus));
      }

      const snapshot = await getDocs(q);
      const reviewsList: KYCReview[] = [];

      for (const docSnap of snapshot.docs) {
        const kycData = docSnap.data();
        const userDoc = await getDoc(doc(db, 'users', kycData.userId));
        const userData = userDoc.data();

        reviewsList.push({
          id: docSnap.id,
          userId: kycData.userId,
          customerName: userData?.fullName || 'Unknown',
          dipoId: userData?.dipoId || '',
          email: userData?.email || '',
          phone: userData?.phone,
          documents: kycData.documents || [],
          status: kycData.status || 'pending',
          kycStatus: userData?.kycStatus || 'pending',
          submittedAt: kycData.submittedAt?.toDate() || new Date(),
          reviewedAt: kycData.reviewedAt?.toDate(),
          rejectionReason: kycData.rejectionReason,
          reviewNotes: kycData.reviewNotes,
        });
      }

      setReviews(reviewsList.sort((a, b) => b.submittedAt.getTime() - a.submittedAt.getTime()));
    } catch (error) {
      console.error('Error loading KYC reviews:', error);
      toast.error('Failed to load KYC reviews');
    } finally {
      setLoading(false);
    }
  };

  const handleApproveKYC = async () => {
    if (!selectedReview || !user) {
      toast.error('No review selected');
      return;
    }

    setReviewing(true);
    try {
      // Update KYC document
      await updateDoc(doc(db, 'kyc_documents', selectedReview.id), {
        status: 'verified',
        reviewedBy: user.uid,
        reviewedAt: Timestamp.now(),
        reviewNotes: reviewNotes,
      });

      // Update user KYC status
      await updateDoc(doc(db, 'users', selectedReview.userId), {
        kycStatus: 'verified',
        updatedAt: Timestamp.now(),
      });

      toast.success('KYC approved successfully!');
      setSelectedReview(null);
      setReviewNotes('');
      loadReviews();
    } catch (error: any) {
      console.error('Error approving KYC:', error);
      toast.error(error.message || 'Failed to approve KYC');
    } finally {
      setReviewing(false);
    }
  };

  const handleRejectKYC = async () => {
    if (!selectedReview || !user) {
      toast.error('No review selected');
      return;
    }

    const finalReason = rejectionReason === 'Other' ? otherReason : rejectionReason;
    if (!finalReason.trim()) {
      toast.error('Please provide a rejection reason');
      return;
    }

    setReviewing(true);
    try {
      // Update KYC document
      await updateDoc(doc(db, 'kyc_documents', selectedReview.id), {
        status: 'rejected',
        reviewedBy: user.uid,
        reviewedAt: Timestamp.now(),
        rejectionReason: finalReason,
        reviewNotes: reviewNotes,
      });

      // Update user KYC status
      await updateDoc(doc(db, 'users', selectedReview.userId), {
        kycStatus: 'rejected',
        updatedAt: Timestamp.now(),
      });

      toast.success('KYC rejected and customer notified');
      setSelectedReview(null);
      setReviewNotes('');
      setRejectionReason('');
      setOtherReason('');
      loadReviews();
    } catch (error: any) {
      console.error('Error rejecting KYC:', error);
      toast.error(error.message || 'Failed to reject KYC');
    } finally {
      setReviewing(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin inline-block w-8 h-8 border-4 border-gray-300 border-t-blue-600 rounded-full"></div>
          <p className="mt-4 text-muted-foreground">Loading KYC reviews...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">KYC Review Management</h1>
        <p className="text-muted-foreground mt-1">Review and verify customer identity documents</p>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2">
        {['pending', 'verified', 'rejected', 'all'].map((status) => (
          <button
            key={status}
            onClick={() => setFilterStatus(status)}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              filterStatus === status
                ? 'bg-blue-600 text-white'
                : 'bg-gray-200 text-gray-800 hover:bg-gray-300'
            }`}
          >
            {status.charAt(0).toUpperCase() + status.slice(1)}
            {status !== 'all' && (
              <span className="ml-2 text-sm">
                ({reviews.filter((r) => r.status === status).length})
              </span>
            )}
          </button>
        ))}
      </div>

      {reviews.length === 0 ? (
        <div className="bg-gray-50 rounded-lg border-2 border-dashed p-12 text-center">
          <FileText className="w-12 h-12 text-gray-400 mx-auto mb-3" />
          <p className="text-lg font-medium text-gray-800">No KYC reviews available</p>
          <p className="text-sm text-gray-600 mt-1">
            {filterStatus === 'pending'
              ? 'All pending reviews have been processed'
              : `No ${filterStatus} reviews found`}
          </p>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Reviews List */}
          <div className="lg:col-span-1 space-y-3">
            <h2 className="font-semibold text-lg">Pending Reviews</h2>
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {reviews.map((review) => (
                <button
                  key={review.id}
                  onClick={() => setSelectedReview(review)}
                  className={`w-full text-left p-4 rounded-lg border-2 transition-all ${
                    selectedReview?.id === review.id
                      ? 'border-blue-600 bg-blue-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-semibold text-sm">{review.customerName}</h3>
                    <span
                      className={`px-2 py-1 rounded text-xs font-medium ${
                        review.status === 'verified'
                          ? 'bg-green-100 text-green-700'
                          : review.status === 'rejected'
                          ? 'bg-red-100 text-red-700'
                          : 'bg-yellow-100 text-yellow-700'
                      }`}
                    >
                      {review.status}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground">{review.dipoId}</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {review.documents.length} documents
                  </p>
                </button>
              ))}
            </div>
          </div>

          {/* Review Details */}
          <div className="lg:col-span-2 space-y-6">
            {selectedReview ? (
              <>
                {/* Customer Info */}
                <div className="bg-white rounded-lg border p-6 space-y-4">
                  <h3 className="font-semibold text-lg">Customer Information</h3>
                  <div className="grid gap-4">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Name</p>
                      <p className="text-base font-semibold">{selectedReview.customerName}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">DIPO ID</p>
                      <p className="text-base font-semibold">{selectedReview.dipoId}</p>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">Email</p>
                        <p className="text-sm">{selectedReview.email}</p>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">Phone</p>
                        <p className="text-sm">{selectedReview.phone || 'Not provided'}</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Documents */}
                <div className="bg-white rounded-lg border p-6 space-y-4">
                  <h3 className="font-semibold text-lg">Submitted Documents</h3>
                  <div className="space-y-2">
                    {selectedReview.documents.map((doc, idx) => (
                      <button
                        key={idx}
                        onClick={() => setPreviewDocument(doc)}
                        className="w-full p-3 border rounded-lg flex items-center justify-between hover:bg-gray-50 transition"
                      >
                        <div className="flex items-center gap-3">
                          <FileText className="w-5 h-5 text-blue-600" />
                          <div className="text-left">
                            <p className="font-medium text-sm">{doc.documentType}</p>
                            <p className="text-xs text-muted-foreground">
                              {new Date(doc.uploadedAt).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                        <Eye className="w-4 h-4 text-gray-600" />
                      </button>
                    ))}
                  </div>
                </div>

                {/* Review Form */}
                {selectedReview.status === 'pending' && (
                  <div className="bg-white rounded-lg border p-6 space-y-4">
                    <h3 className="font-semibold text-lg">Review Decision</h3>

                    <div>
                      <label className="block text-sm font-medium mb-2">Review Notes</label>
                      <textarea
                        value={reviewNotes}
                        onChange={(e) => setReviewNotes(e.target.value)}
                        placeholder="Document condition, findings, etc."
                        className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        rows={3}
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2">Rejection Reason (if rejecting)</label>
                      <select
                        value={rejectionReason}
                        onChange={(e) => setRejectionReason(e.target.value)}
                        className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="">Select rejection reason...</option>
                        {REJECTION_REASONS.map((reason) => (
                          <option key={reason} value={reason}>
                            {reason}
                          </option>
                        ))}
                      </select>
                    </div>

                    {rejectionReason === 'Other' && (
                      <div>
                        <label className="block text-sm font-medium mb-2">Please specify</label>
                        <input
                          type="text"
                          value={otherReason}
                          onChange={(e) => setOtherReason(e.target.value)}
                          placeholder="Enter other reason"
                          className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                    )}

                    <div className="flex gap-3">
                      <button
                        onClick={handleApproveKYC}
                        disabled={reviewing}
                        className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 disabled:opacity-50 transition flex items-center justify-center gap-2"
                      >
                        <CheckCircle className="w-4 h-4" />
                        Approve KYC
                      </button>
                      <button
                        onClick={handleRejectKYC}
                        disabled={reviewing}
                        className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700 disabled:opacity-50 transition flex items-center justify-center gap-2"
                      >
                        <XCircle className="w-4 h-4" />
                        Reject KYC
                      </button>
                    </div>
                  </div>
                )}

                {selectedReview.status !== 'pending' && (
                  <div className={`p-4 rounded-lg border-2 ${
                    selectedReview.status === 'verified'
                      ? 'bg-green-50 border-green-200'
                      : 'bg-red-50 border-red-200'
                  }`}>
                    <div className="flex items-start gap-3">
                      {selectedReview.status === 'verified' ? (
                        <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                      ) : (
                        <XCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                      )}
                      <div>
                        <p className="font-semibold text-sm">
                          {selectedReview.status === 'verified' ? 'Approved' : 'Rejected'}
                        </p>
                        {selectedReview.rejectionReason && (
                          <p className="text-sm text-gray-700 mt-1">
                            <strong>Reason:</strong> {selectedReview.rejectionReason}
                          </p>
                        )}
                        {selectedReview.reviewNotes && (
                          <p className="text-sm text-gray-700 mt-1">
                            <strong>Notes:</strong> {selectedReview.reviewNotes}
                          </p>
                        )}
                        {selectedReview.reviewedAt && (
                          <p className="text-xs text-gray-600 mt-2">
                            {new Date(selectedReview.reviewedAt).toLocaleString()}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="bg-gray-50 rounded-lg border-2 border-dashed p-12 text-center">
                <AlertCircle className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                <p className="text-lg font-medium text-gray-800">Select a review to begin</p>
                <p className="text-sm text-gray-600 mt-1">Choose a customer review from the list</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Document Preview Modal */}
      {previewDocument && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-96 overflow-auto p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-semibold text-lg">{previewDocument.documentType}</h3>
              <button
                onClick={() => setPreviewDocument(null)}
                className="text-gray-500 hover:text-gray-700"
              >
                ✕
              </button>
            </div>
            <div className="bg-gray-100 p-4 rounded text-center">
              <p className="text-muted-foreground">Document: {previewDocument.fileName}</p>
              <p className="text-xs text-gray-600 mt-2">
                Uploaded: {new Date(previewDocument.uploadedAt).toLocaleString()}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
