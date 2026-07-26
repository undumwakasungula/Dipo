'use client'

import { useEffect, useState } from 'react'
import { useAuth } from '@/lib/auth-context'
import { db, storage } from '@/lib/firebase'
import { doc, getDoc, setDoc, Timestamp } from 'firebase/firestore'
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage'
import {
  Upload,
  CheckCircle,
  Clock,
  AlertCircle,
  Camera,
  Shield,
  ChevronRight,
  X,
} from 'lucide-react'
import { toast } from 'sonner'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import Link from 'next/link'

interface KYCData {
  status: 'pending' | 'verified' | 'rejected'
  firstName: string
  lastName: string
  dateOfBirth: string
  occupation: string
  idType: string
  idNumber: string
  idDocument: string
  proofOfAddress: string
  selfie: string
  submittedAt: Date | null
  verifiedAt: Date | null
}

const STEPS = [
  { id: 1, label: 'Personal Info', status: 'completed' },
  { id: 2, label: 'National ID Upload', status: 'active' },
  { id: 3, label: 'Face Verification', status: 'next' },
  { id: 4, label: 'Review & Submit', status: 'final' },
]

export default function KYCPage() {
  const { user, userProfile } = useAuth()
  const [kyc, setKyc] = useState<KYCData | null>(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [currentStep, setCurrentStep] = useState(2)
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    dateOfBirth: '',
    occupation: '',
    idType: 'national_id',
    idNumber: '',
    idDocument: null as File | null,
    idDocumentBack: null as File | null,
    proofOfAddress: null as File | null,
    selfie: null as File | null,
  })

  const profileMaturity = kyc?.status === 'verified' ? 100 : kyc?.submittedAt ? 75 : currentStep === 1 ? 25 : currentStep === 2 ? 35 : currentStep === 3 ? 65 : 85

  useEffect(() => {
    const fetchKYC = async () => {
      if (!user) return
      try {
        const kycRef = doc(db, 'kyc', user.uid)
        const kycSnap = await getDoc(kycRef)
        if (kycSnap.exists()) {
          const data = kycSnap.data()
          setKyc({
            ...data,
            submittedAt: data.submittedAt?.toDate() || null,
            verifiedAt: data.verifiedAt?.toDate() || null,
          } as KYCData)
          if (data.status === 'verified') setCurrentStep(4)
        } else {
          setKyc({
            status: 'pending',
            firstName: userProfile?.fullName?.split(' ')[0] || '',
            lastName: userProfile?.fullName?.split(' ').slice(1).join(' ') || '',
            dateOfBirth: '',
            idType: 'national_id',
            idNumber: '',
            idDocument: '',
            proofOfAddress: '',
            selfie: '',
            submittedAt: null,
            verifiedAt: null,
          })
          setFormData((f) => ({
            ...f,
            firstName: userProfile?.fullName?.split(' ')[0] || '',
            lastName: userProfile?.fullName?.split(' ').slice(1).join(' ') || '',
          }))
        }
      } catch (error) {
        console.error('Error fetching KYC:', error)
        toast.error('Failed to load KYC data')
      } finally {
        setLoading(false)
      }
    }
    fetchKYC()
  }, [user, userProfile])

  const handleFileUpload = async (file: File, folder: string): Promise<string> => {
    const storageRef = ref(storage, `kyc/${user?.uid}/${folder}/${Date.now()}_${file.name}`)
    await uploadBytes(storageRef, file)
    return await getDownloadURL(storageRef)
  }

  const handleSubmitKYC = async () => {
    if (!user) return
    if (!formData.firstName || !formData.lastName || !formData.dateOfBirth || !formData.idNumber) {
      toast.error('Please fill in all required fields')
      return
    }
    if (!formData.idDocument || !formData.proofOfAddress || !formData.selfie) {
      toast.error('Please upload all required documents')
      return
    }

    setSubmitting(true)
    try {
      setUploading(true)
      const idDocUrl = await handleFileUpload(formData.idDocument, 'id_document')
      const addressUrl = await handleFileUpload(formData.proofOfAddress, 'proof_of_address')
      const selfieUrl = await handleFileUpload(formData.selfie, 'selfie')
      setUploading(false)

      const kycData = {
        status: 'pending',
        firstName: formData.firstName,
        lastName: formData.lastName,
        dateOfBirth: formData.dateOfBirth,
        occupation: formData.occupation,
        idType: formData.idType,
        idNumber: formData.idNumber,
        idDocument: idDocUrl,
        proofOfAddress: addressUrl,
        selfie: selfieUrl,
        submittedAt: Timestamp.now(),
        verifiedAt: null,
      }

      await setDoc(doc(db, 'kyc', user.uid), kycData)
      setKyc({ ...kycData, submittedAt: new Date(), verifiedAt: null } as KYCData)
      setCurrentStep(4)
      toast.success('KYC submitted for verification')
    } catch (error) {
      console.error('Error submitting KYC:', error)
      toast.error('Failed to submit KYC')
    } finally {
      setSubmitting(false)
      setUploading(false)
    }
  }

  const getStepStatus = (stepId: number) => {
    if (kyc?.status === 'verified') return 'completed'
    if (stepId < currentStep) return 'completed'
    if (stepId === currentStep) return 'active'
    return 'next'
  }

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="h-12 w-12 animate-spin rounded-full border-b-2 border-[var(--dipo-navy)]" />
      </div>
    )
  }

  return (
    <div className="min-h-full">
      {/* KYC Portal Header */}
      <div className="mb-6 flex items-center justify-between border-b border-border pb-4">
        <div className="flex items-center gap-4">
          <span className="text-xl font-bold text-[var(--dipo-navy)]">DIPO</span>
          <span className="text-sm text-muted-foreground">KYC PORTAL v2.4</span>
        </div>
        <Link href="/dashboard" className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <X className="h-4 w-4" /> Exit
        </Link>
      </div>

      <div className="grid gap-8 lg:grid-cols-[280px_1fr]">
        {/* Sidebar */}
        <div className="space-y-6">
          {/* Profile Card */}
          <Card>
            <div className="flex items-center gap-3 mb-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--dipo-navy)] text-sm font-bold text-white">
                {formData.firstName[0]}{formData.lastName[0]}
              </div>
              <div>
                <p className="font-semibold">{formData.firstName} {formData.lastName}</p>
                <p className="text-xs text-muted-foreground">
                  {kyc?.status === 'verified' ? 'Verified Digital Identity' : 'Unverified Digital Identity'}
                </p>
              </div>
            </div>
            <div>
              <div className="mb-1 flex justify-between text-xs">
                <span className="text-muted-foreground">Profile Maturity</span>
                <span className="font-semibold">{profileMaturity}%</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-muted">
                <div className="h-full rounded-full bg-[var(--dipo-navy)] transition-all" style={{ width: `${profileMaturity}%` }} />
              </div>
            </div>
          </Card>

          {/* Steps */}
          <Card>
            <div className="space-y-4">
              {STEPS.map((step) => {
                const status = getStepStatus(step.id)
                return (
                  <div key={step.id} className="flex items-center gap-3">
                    <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                      status === 'completed' ? 'bg-[var(--dipo-green)] text-white' :
                      status === 'active' ? 'bg-[var(--dipo-navy)] text-white' :
                      'bg-muted text-muted-foreground'
                    }`}>
                      {status === 'completed' ? <CheckCircle className="h-4 w-4" /> : step.id}
                    </div>
                    <div>
                      <p className={`text-sm font-medium ${status === 'active' ? 'text-[var(--dipo-navy)]' : 'text-muted-foreground'}`}>
                        {step.label}
                      </p>
                      <p className="text-xs capitalize text-muted-foreground">
                        {status === 'completed' ? 'Completed' : status === 'active' ? 'Active' : status === 'next' ? 'Next' : 'Final'}
                      </p>
                    </div>
                  </div>
                )
              })}
            </div>
          </Card>

          {/* Security Badge */}
          <Card variant="gold" className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <Shield className="h-4 w-4" />
              <p className="text-sm font-bold">Bank-Grade Encryption</p>
            </div>
            <p className="text-xs opacity-80">AES-256 encryption protects all your identity documents.</p>
          </Card>
        </div>

        {/* Main Content */}
        <div className="space-y-6">
          {kyc?.status === 'verified' && (
            <Card className="border-[var(--dipo-green)] bg-[var(--dipo-green-light)]">
              <div className="flex items-center gap-4">
                <CheckCircle className="h-10 w-10 text-[var(--dipo-green)]" />
                <div>
                  <h3 className="font-bold text-[var(--dipo-green)]">Identity Verified</h3>
                  <p className="text-sm text-muted-foreground">Your DIPO Digital Identity is fully verified.</p>
                </div>
              </div>
            </Card>
          )}

          {kyc?.status === 'rejected' && (
            <Card className="border-red-200 bg-red-50">
              <div className="flex items-center gap-4">
                <AlertCircle className="h-10 w-10 text-red-600" />
                <div>
                  <h3 className="font-bold text-red-800">Verification Rejected</h3>
                  <p className="text-sm text-red-700">Please resubmit your documents with clearer photos.</p>
                </div>
              </div>
            </Card>
          )}

          {kyc?.submittedAt && kyc.status === 'pending' && (
            <Card className="border-yellow-200 bg-yellow-50">
              <div className="flex items-center gap-4">
                <Clock className="h-10 w-10 text-yellow-600" />
                <div>
                  <h3 className="font-bold text-yellow-800">Under Review</h3>
                  <p className="text-sm text-yellow-700">Your application is being reviewed by our team.</p>
                </div>
              </div>
            </Card>
          )}

          {(!kyc?.submittedAt || kyc.status === 'rejected') && (
            <>
              {currentStep === 1 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-2xl">Personal Information</CardTitle>
                    <p className="text-sm text-muted-foreground">Tell us about yourself to begin verification.</p>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid gap-4 md:grid-cols-2">
                      <div>
                        <label className="mb-2 block text-sm font-medium">First Name *</label>
                        <input className="dipo-input" value={formData.firstName} onChange={(e) => setFormData({ ...formData, firstName: e.target.value })} required />
                      </div>
                      <div>
                        <label className="mb-2 block text-sm font-medium">Last Name *</label>
                        <input className="dipo-input" value={formData.lastName} onChange={(e) => setFormData({ ...formData, lastName: e.target.value })} required />
                      </div>
                    </div>
                    <div>
                      <label className="mb-2 block text-sm font-medium">Date of Birth *</label>
                      <input type="date" className="dipo-input" value={formData.dateOfBirth} onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value })} required />
                    </div>
                    <div>
                      <label className="mb-2 block text-sm font-medium">National ID Number *</label>
                      <input className="dipo-input" value={formData.idNumber} onChange={(e) => setFormData({ ...formData, idNumber: e.target.value })} required />
                    </div>
                    <div>
                      <label className="mb-2 block text-sm font-medium">Occupation</label>
                      <input className="dipo-input" value={formData.occupation} onChange={(e) => setFormData({ ...formData, occupation: e.target.value })} />
                    </div>
                    <button onClick={() => setCurrentStep(2)} className="button-primary">
                      Continue to ID Upload <ChevronRight className="h-4 w-4" />
                    </button>
                  </CardContent>
                </Card>
              )}

              {currentStep === 2 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-2xl">Upload National Identity</CardTitle>
                    <p className="text-sm text-muted-foreground">
                      Provide clear photos of your Malawian National ID — front and back sides.
                    </p>
                  </CardHeader>
                  <CardContent>
                    <div className="grid gap-4 md:grid-cols-2 mb-6">
                      {[
                        { key: 'idDocument' as const, label: 'Front Side', hint: 'JPG, PNG, PDF · Max 5MB' },
                        { key: 'idDocumentBack' as const, label: 'Back Side', hint: 'Capture barcode and MRZ zone' },
                      ].map(({ key, label, hint }) => (
                        <div key={key}>
                          <label className="mb-2 block text-sm font-medium">{label}</label>
                          <div className="flex min-h-[160px] cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-border p-6 transition hover:border-[var(--dipo-navy)]">
                            <input
                              type="file"
                              id={key}
                              className="hidden"
                              accept="image/*,application/pdf"
                              onChange={(e) => setFormData({ ...formData, [key]: e.target.files?.[0] || null })}
                            />
                            <label htmlFor={key} className="cursor-pointer text-center">
                              <Upload className="mx-auto mb-2 h-8 w-8 text-muted-foreground" />
                              <p className="text-sm font-medium">
                                {formData[key]?.name || `Upload ${label}`}
                              </p>
                              <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
                            </label>
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="flex gap-3">
                      <button onClick={() => setCurrentStep(1)} className="button-secondary">Back to Personal Info</button>
                      <button onClick={() => setCurrentStep(3)} className="button-primary flex-1">
                        Continue to Face Match <ChevronRight className="h-4 w-4" />
                      </button>
                    </div>
                  </CardContent>
                </Card>
              )}

              {currentStep === 3 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-2xl">Face Verification</CardTitle>
                    <p className="text-sm text-muted-foreground">Take a clear selfie for biometric identity matching.</p>
                  </CardHeader>
                  <CardContent>
                    <div className="grid gap-6 md:grid-cols-2 mb-6">
                      <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-border p-8">
                        <div className="relative mb-4 flex h-32 w-32 items-center justify-center rounded-full bg-[var(--dipo-cream-dark)]">
                          <Camera className="h-10 w-10 text-muted-foreground" />
                          {formData.selfie && (
                            <Badge variant="green" className="absolute -bottom-2">Face Detected</Badge>
                          )}
                        </div>
                        <input
                          type="file"
                          id="selfie"
                          className="hidden"
                          accept="image/*"
                          onChange={(e) => setFormData({ ...formData, selfie: e.target.files?.[0] || null })}
                        />
                        <label htmlFor="selfie">
                          <span className="button-primary cursor-pointer">
                            <Camera className="h-4 w-4" /> Open Biometric Camera
                          </span>
                        </label>
                      </div>
                      <div>
                        <p className="mb-3 text-sm font-semibold">Quick Tips</p>
                        <ul className="space-y-2 text-sm text-muted-foreground">
                          <li>• Use a well-lit area with natural light</li>
                          <li>• Remove glasses, hats, and accessories</li>
                          <li>• Keep a neutral expression, face the camera</li>
                          <li>• Ensure your full face is visible in frame</li>
                        </ul>
                        <div className="mt-4">
                          <label className="mb-2 block text-sm font-medium">Proof of Address *</label>
                          <input
                            type="file"
                            id="address"
                            className="dipo-input"
                            accept="image/*,application/pdf"
                            onChange={(e) => setFormData({ ...formData, proofOfAddress: e.target.files?.[0] || null })}
                          />
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-3">
                      <button onClick={() => setCurrentStep(2)} className="button-secondary">Back</button>
                      <button onClick={() => setCurrentStep(4)} className="button-primary flex-1">
                        Review & Submit <ChevronRight className="h-4 w-4" />
                      </button>
                    </div>
                  </CardContent>
                </Card>
              )}

              {currentStep === 4 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-2xl">Review & Submit</CardTitle>
                    <p className="text-sm text-muted-foreground">Confirm your details before submitting for verification.</p>
                  </CardHeader>
                  <CardContent>
                    <div className="mb-6 space-y-3 rounded-xl bg-[var(--dipo-cream-dark)] p-4 text-sm">
                      <div className="flex justify-between"><span className="text-muted-foreground">Name</span><span className="font-semibold">{formData.firstName} {formData.lastName}</span></div>
                      <div className="flex justify-between"><span className="text-muted-foreground">Date of Birth</span><span className="font-semibold">{formData.dateOfBirth}</span></div>
                      <div className="flex justify-between"><span className="text-muted-foreground">ID Number</span><span className="font-semibold">{formData.idNumber}</span></div>
                      <div className="flex justify-between"><span className="text-muted-foreground">Documents</span><span className="font-semibold text-[var(--dipo-green)]">
                        {[formData.idDocument, formData.proofOfAddress, formData.selfie].filter(Boolean).length}/3 uploaded
                      </span></div>
                    </div>
                    <div className="flex gap-3">
                      <button onClick={() => setCurrentStep(3)} className="button-secondary">Back</button>
                      <button onClick={handleSubmitKYC} disabled={submitting || uploading} className="button-green flex-1">
                        {uploading ? 'Uploading...' : submitting ? 'Submitting...' : 'Submit for Verification'}
                      </button>
                    </div>
                  </CardContent>
                </Card>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}
