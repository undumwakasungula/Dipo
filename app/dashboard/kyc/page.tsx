'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { db, storage } from '@/lib/firebase';
import { doc, getDoc, setDoc, Timestamp } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { Upload, CheckCircle, Clock, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';

interface KYCData {
  status: 'pending' | 'verified' | 'rejected';
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  occupation: string;
  idType: string;
  idNumber: string;
  idDocument: string;
  proofOfAddress: string;
  selfie: string;
  businessType?: string; // sole, partnership, company
  businessCertificate?: string;
  businessRegistration?: string;
  submittedAt: Date | null;
  verifiedAt: Date | null;
}

export default function KYCPage() {
  const { user, userProfile } = useAuth();
  const [kyc, setKyc] = useState<KYCData | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    dateOfBirth: '',
    occupation: '',
    idType: 'national_id',
    idNumber: '',
    idDocument: null as File | null,
    proofOfAddress: null as File | null,
    selfie: null as File | null,
    businessType: '', // sole, partnership, company
    businessCertificate: null as File | null,
    businessRegistration: null as File | null,
  });
  const [hasBusinessAccount, setHasBusinessAccount] = useState(false);

  useEffect(() => {
    const fetchKYC = async () => {
      if (!user) return;

      try {
        const kycRef = doc(db, 'kyc', user.uid);
        const kycSnap = await getDoc(kycRef);
        if (kycSnap.exists()) {
          const data = kycSnap.data();
          setKyc({
            ...data,
            submittedAt: data.submittedAt?.toDate() || null,
            verifiedAt: data.verifiedAt?.toDate() || null,
          } as KYCData);
        } else {
          setKyc({
            status: 'pending',
            firstName: '',
            lastName: '',
            dateOfBirth: '',
            idType: 'national_id',
            idNumber: '',
            idDocument: '',
            proofOfAddress: '',
            selfie: '',
            submittedAt: null,
            verifiedAt: null,
          });
        }
      } catch (error) {
        console.error('Error fetching KYC:', error);
        toast.error('Failed to load KYC data');
      } finally {
        setLoading(false);
      }
    };

    fetchKYC();
  }, [user]);

  const handleFileUpload = async (file: File, folder: string): Promise<string> => {
    try {
      const storageRef = ref(storage, `kyc/${user?.uid}/${folder}/${Date.now()}_${file.name}`);
      await uploadBytes(storageRef, file);
      return await getDownloadURL(storageRef);
    } catch (error) {
      console.error('Error uploading file:', error);
      throw error;
    }
  };

  const handleSubmitKYC = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    if (!formData.firstName || !formData.lastName || !formData.dateOfBirth || !formData.idNumber) {
      toast.error('Please fill in all required fields');
      return;
    }

    if (!formData.idDocument || !formData.proofOfAddress || !formData.selfie) {
      toast.error('Please upload all required documents');
      return;
    }

    setSubmitting(true);
    try {
      setUploading(true);
      // Upload documents
      const idDocUrl = await handleFileUpload(formData.idDocument, 'id_document');
      const addressUrl = await handleFileUpload(formData.proofOfAddress, 'proof_of_address');
      const selfieUrl = await handleFileUpload(formData.selfie, 'selfie');
      setUploading(false);

      // Save KYC data
      const kycData = {
        status: 'pending',
        firstName: formData.firstName,
        lastName: formData.lastName,
        dateOfBirth: formData.dateOfBirth,
        idType: formData.idType,
        idNumber: formData.idNumber,
        idDocument: idDocUrl,
        proofOfAddress: addressUrl,
        selfie: selfieUrl,
        submittedAt: Timestamp.now(),
        verifiedAt: null,
      };

      await setDoc(doc(db, 'kyc', user.uid), kycData);

      setKyc({
        ...kycData,
        submittedAt: new Date(),
        verifiedAt: null,
      } as KYCData);

      toast.success('KYC submitted for verification');
      
      // Reset form
      setFormData({
        firstName: '',
        lastName: '',
        dateOfBirth: '',
        idType: 'national_id',
        idNumber: '',
        idDocument: null,
        proofOfAddress: null,
        selfie: null,
      });
    } catch (error) {
      console.error('Error submitting KYC:', error);
      toast.error('Failed to submit KYC');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">KYC Verification</h1>
        <p className="text-muted-foreground mt-1">Complete your identity verification to unlock full platform access</p>
      </div>

      {/* Status Card */}
      {kyc?.status && kyc.status !== 'pending' && (
        <div className={`card ${kyc.status === 'verified' ? 'border-green-200 bg-green-50' : 'border-yellow-200 bg-yellow-50'}`}>
          <div className="flex items-center gap-4">
            {kyc.status === 'verified' ? (
              <CheckCircle className="w-8 h-8 text-green-600 flex-shrink-0" />
            ) : kyc.status === 'rejected' ? (
              <AlertCircle className="w-8 h-8 text-red-600 flex-shrink-0" />
            ) : (
              <Clock className="w-8 h-8 text-yellow-600 flex-shrink-0" />
            )}
            <div className="flex-1">
              <h3 className="font-bold">
                {kyc.status === 'verified'
                  ? 'Verified'
                  : kyc.status === 'rejected'
                  ? 'Rejected'
                  : 'Under Review'}
              </h3>
              <p className="text-sm">
                {kyc.status === 'verified'
                  ? 'Your identity has been verified'
                  : kyc.status === 'rejected'
                  ? 'Your KYC application was rejected. Please try again.'
                  : 'Your application is being reviewed'}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* KYC Form */}
      {(!kyc?.status || kyc.status === 'pending' || kyc.status === 'rejected') && (
        <form onSubmit={handleSubmitKYC} className="card max-w-2xl">
          <h3 className="card-title mb-6">Personal Information</h3>

          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">First Name *</label>
                <input
                  type="text"
                  value={formData.firstName}
                  onChange={(e) =>
                    setFormData({ ...formData, firstName: e.target.value })
                  }
                  className="input w-full"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Last Name *</label>
                <input
                  type="text"
                  value={formData.lastName}
                  onChange={(e) =>
                    setFormData({ ...formData, lastName: e.target.value })
                  }
                  className="input w-full"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Date of Birth *
              </label>
              <input
                type="date"
                value={formData.dateOfBirth}
                onChange={(e) =>
                  setFormData({ ...formData, dateOfBirth: e.target.value })
                }
                className="input w-full"
                required
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">ID Type *</label>
                <select
                  value={formData.idType}
                  onChange={(e) =>
                    setFormData({ ...formData, idType: e.target.value })
                  }
                  className="input w-full"
                >
                  <option value="national_id">National ID</option>
                  <option value="passport">Passport</option>
                  <option value="driver_license">Driver License</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">ID Number *</label>
                <input
                  type="text"
                  value={formData.idNumber}
                  onChange={(e) =>
                    setFormData({ ...formData, idNumber: e.target.value })
                  }
                  className="input w-full"
                  required
                />
              </div>
            </div>

            <div className="border-t pt-6">
              <h4 className="font-bold mb-4">Upload Documents</h4>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">
                    ID Document *
                  </label>
                  <div className="border-2 border-dashed border-border rounded-lg p-6 hover:border-primary transition-colors cursor-pointer">
                    <input
                      type="file"
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          idDocument: e.target.files?.[0] || null,
                        })
                      }
                      className="hidden"
                      id="id-document"
                      accept="image/*,application/pdf"
                    />
                    <label
                      htmlFor="id-document"
                      className="flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Upload className="w-5 h-5 text-muted-foreground" />
                      <div className="text-center">
                        <p className="font-medium">
                          {formData.idDocument?.name || 'Click to upload'}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          PNG, JPG, PDF (max 10MB)
                        </p>
                      </div>
                    </label>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">
                    Proof of Address *
                  </label>
                  <div className="border-2 border-dashed border-border rounded-lg p-6 hover:border-primary transition-colors cursor-pointer">
                    <input
                      type="file"
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          proofOfAddress: e.target.files?.[0] || null,
                        })
                      }
                      className="hidden"
                      id="address-doc"
                      accept="image/*,application/pdf"
                    />
                    <label
                      htmlFor="address-doc"
                      className="flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Upload className="w-5 h-5 text-muted-foreground" />
                      <div className="text-center">
                        <p className="font-medium">
                          {formData.proofOfAddress?.name || 'Click to upload'}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          PNG, JPG, PDF (max 10MB)
                        </p>
                      </div>
                    </label>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">
                    Selfie *
                  </label>
                  <div className="border-2 border-dashed border-border rounded-lg p-6 hover:border-primary transition-colors cursor-pointer">
                    <input
                      type="file"
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          selfie: e.target.files?.[0] || null,
                        })
                      }
                      className="hidden"
                      id="selfie"
                      accept="image/*"
                    />
                    <label
                      htmlFor="selfie"
                      className="flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Upload className="w-5 h-5 text-muted-foreground" />
                      <div className="text-center">
                        <p className="font-medium">
                          {formData.selfie?.name || 'Click to upload'}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          PNG, JPG (max 10MB)
                        </p>
                      </div>
                    </label>
                  </div>
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting || uploading}
              className="button-primary w-full"
            >
              {uploading ? 'Uploading...' : submitting ? 'Submitting...' : 'Submit KYC'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
