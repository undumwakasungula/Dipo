'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/lib/auth-context';
import { useRouter } from 'next/navigation';
import { db } from '@/lib/firebase';
import { collection, getDocs, query, where, addDoc, updateDoc, doc, deleteDoc, Timestamp } from 'firebase/firestore';
import { Users, Plus, Check, X, AlertCircle, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { Guarantor, validateGuarantorRequest, guarantorRelationships, getGuarantorStatus, getRequiredGuarantors, canAddMoreGuarantors } from '@/lib/guarantor';

export default function GuarantorsPage() {
  const { userProfile, user } = useAuth();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [guarantors, setGuarantors] = useState<Guarantor[]>([]);
  const [loans, setLoans] = useState<any[]>([]);
  const [selectedLoan, setSelectedLoan] = useState<string>('');
  const [showForm, setShowForm] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const [formData, setFormData] = useState({
    guarantorName: '',
    guarantorPhone: '',
    relationship: '',
  });

  useEffect(() => {
    if (!userProfile || userProfile.role !== 'customer') {
      router.push('/dashboard');
      return;
    }
    loadData();
  }, [userProfile, user, router]);

  const loadData = async () => {
    if (!user) return;
    setLoading(true);
    try {
      // Load user's loans
      const loansQuery = query(collection(db, 'loans'), where('userId', '==', user.uid));
      const loansSnap = await getDocs(loansQuery);
      const loansData = loansSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setLoans(loansData);

      // Load guarantors
      const guarantorQuery = query(collection(db, 'guarantors'), where('borrowerId', '==', user.uid));
      const guarantorSnap = await getDocs(guarantorQuery);
      const guarantorData = guarantorSnap.docs.map(doc => {
        const data = doc.data();
        return {
          id: doc.id,
          ...data,
          invitationSentAt: data.invitationSentAt?.toDate?.() || new Date(),
          respondedAt: data.respondedAt?.toDate?.() || undefined,
          createdAt: data.createdAt?.toDate?.() || new Date(),
          updatedAt: data.updatedAt?.toDate?.() || new Date(),
        } as Guarantor;
      });
      setGuarantors(guarantorData);
    } catch (error) {
      console.error('Error loading data:', error);
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const handleAddGuarantor = async () => {
    if (!selectedLoan) {
      toast.error('Please select a loan');
      return;
    }

    const validation = validateGuarantorRequest({
      loanId: selectedLoan,
      borrowerId: user!.uid,
      guarantorPhone: formData.guarantorPhone,
      guarantorName: formData.guarantorName,
      relationship: formData.relationship,
    });

    if (!validation.valid) {
      validation.errors.forEach(err => toast.error(err));
      return;
    }

    // Check max guarantors
    const loanGuarantors = guarantors.filter(g => g.loanId === selectedLoan);
    const loan = loans.find(l => l.id === selectedLoan);
    const requiredGuarantors = getRequiredGuarantors(loan?.amount || 0);

    if (!canAddMoreGuarantors(loanGuarantors.length, requiredGuarantors)) {
      toast.error(`Maximum ${requiredGuarantors} guarantors allowed for this loan`);
      return;
    }

    setIsSaving(true);
    try {
      await addDoc(collection(db, 'guarantors'), {
        loanId: selectedLoan,
        borrowerId: user!.uid,
        guarantorPhone: formData.guarantorPhone,
        guarantorName: formData.guarantorName,
        guarantorDIPOId: '',
        relationship: formData.relationship,
        status: 'pending',
        invitationSentAt: Timestamp.now(),
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
      });

      toast.success('Guarantor invitation sent!');
      setFormData({ guarantorName: '', guarantorPhone: '', relationship: '' });
      setSelectedLoan('');
      setShowForm(false);
      loadData();
    } catch (error: any) {
      toast.error(error.message || 'Failed to add guarantor');
    } finally {
      setIsSaving(false);
    }
  };

  const handleRemoveGuarantor = async (id: string) => {
    if (!confirm('Remove this guarantor?')) return;

    try {
      await deleteDoc(doc(db, 'guarantors', id));
      toast.success('Guarantor removed');
      loadData();
    } catch (error: any) {
      toast.error('Failed to remove guarantor');
    }
  };

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="animate-spin inline-block w-8 h-8 border-4 border-gray-300 border-t-blue-600 rounded-full"></div>
        <p className="mt-4 text-muted-foreground">Loading...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Loan Guarantors</h1>
        <p className="text-muted-foreground">Manage guarantors for your loans</p>
      </div>

      {/* Add Guarantor Button */}
      <button
        onClick={() => setShowForm(!showForm)}
        className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
      >
        <Plus className="w-4 h-4" />
        Add Guarantor
      </button>

      {/* Add Guarantor Form */}
      {showForm && (
        <div className="bg-white rounded-lg border border-gray-200 p-6 space-y-4">
          <h2 className="text-lg font-semibold">Add New Guarantor</h2>

          {/* Loan Selection */}
          <div>
            <label className="block text-sm font-medium mb-2">Select Loan</label>
            <select
              value={selectedLoan}
              onChange={(e) => setSelectedLoan(e.target.value)}
              className="input w-full"
            >
              <option value="">Choose a loan...</option>
              {loans.map(loan => (
                <option key={loan.id} value={loan.id}>
                  Loan {loan.id.substring(0, 8)} - MWK {loan.amount?.toLocaleString() || 0}
                </option>
              ))}
            </select>
          </div>

          {/* Guarantor Details */}
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Guarantor Name</label>
              <input
                type="text"
                value={formData.guarantorName}
                onChange={(e) => setFormData({ ...formData, guarantorName: e.target.value })}
                placeholder="Full name"
                className="input w-full"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Phone Number</label>
              <input
                type="tel"
                value={formData.guarantorPhone}
                onChange={(e) => setFormData({ ...formData, guarantorPhone: e.target.value })}
                placeholder="+265 ..."
                className="input w-full"
              />
            </div>
          </div>

          {/* Relationship */}
          <div>
            <label className="block text-sm font-medium mb-2">Relationship</label>
            <select
              value={formData.relationship}
              onChange={(e) => setFormData({ ...formData, relationship: e.target.value })}
              className="input w-full"
            >
              <option value="">Select relationship...</option>
              {guarantorRelationships.map(rel => (
                <option key={rel} value={rel}>{rel}</option>
              ))}
            </select>
          </div>

          {/* Form Actions */}
          <div className="flex gap-2 pt-4">
            <button
              onClick={handleAddGuarantor}
              disabled={isSaving}
              className="flex-1 button-primary"
            >
              {isSaving ? 'Adding...' : 'Send Invitation'}
            </button>
            <button
              onClick={() => setShowForm(false)}
              className="flex-1 button-secondary"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Guarantors List */}
      <div className="space-y-4">
        <h2 className="text-lg font-semibold">Your Guarantors</h2>

        {guarantors.length === 0 ? (
          <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
            <Users className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">No guarantors added yet</p>
          </div>
        ) : (
          <div className="space-y-3">
            {guarantors.map(guarantor => {
              const status = getGuarantorStatus(guarantor.status);
              return (
                <div
                  key={guarantor.id}
                  className="bg-white rounded-lg border border-gray-200 p-4"
                >
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <h3 className="font-semibold">{guarantor.guarantorName}</h3>
                      <p className="text-sm text-muted-foreground">{guarantor.guarantorPhone}</p>
                      <p className="text-xs text-muted-foreground mt-1">Relationship: {guarantor.relationship}</p>
                    </div>
                    <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${status.color}`}>
                      {status.label}
                    </span>
                  </div>

                  <div className="grid md:grid-cols-3 gap-4 mb-3 pb-3 border-t pt-3 text-sm">
                    <div>
                      <p className="text-muted-foreground">Invited</p>
                      <p className="font-medium">{guarantor.invitationSentAt?.toLocaleDateString()}</p>
                    </div>
                    {guarantor.respondedAt && (
                      <div>
                        <p className="text-muted-foreground">Responded</p>
                        <p className="font-medium">{guarantor.respondedAt.toLocaleDateString()}</p>
                      </div>
                    )}
                    {guarantor.rejectionReason && (
                      <div>
                        <p className="text-muted-foreground">Reason</p>
                        <p className="font-medium text-red-600">{guarantor.rejectionReason}</p>
                      </div>
                    )}
                  </div>

                  <div className="flex gap-2">
                    {guarantor.status === 'pending' && (
                      <button
                        onClick={() => handleRemoveGuarantor(guarantor.id)}
                        className="flex items-center gap-1 px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded transition"
                      >
                        <Trash2 className="w-4 h-4" />
                        Cancel Invite
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Information */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h3 className="font-semibold text-blue-900 mb-2">About Guarantors</h3>
        <ul className="text-sm text-blue-800 space-y-1">
          <li>- Guarantors provide additional security for your loan</li>
          <li>- They must be Malawi residents with valid documentation</li>
          <li>- Required guarantors depend on loan amount</li>
          <li>- Guarantors must accept your invitation</li>
          <li>- Guarantor information is kept confidential</li>
        </ul>
      </div>
    </div>
  );
}
