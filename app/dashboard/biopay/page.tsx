'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/lib/auth-context'
import { toast } from 'sonner'
import {
  Smartphone,
  Fingerprint,
  Plus,
  Trash2,
  CheckCircle,
  AlertCircle,
  Shield,
  QrCode,
  ScanFace,
  Zap,
  Download,
  ChevronRight,
} from 'lucide-react'
import { db } from '@/lib/firebase'
import { collection, query, where, getDocs, addDoc, deleteDoc, doc, Timestamp } from 'firebase/firestore'
import { BioPayDevice, BioPayTransaction, generateDeviceId, approveBioPayTransaction } from '@/lib/biopay'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

const DEMO_AUTH_HISTORY = [
  { action: 'Merchant Payment', device: 'Galaxy S23 Ultra', location: 'Lilongwe, MW', time: 'Today, 11:45 AM', status: 'success' },
  { action: 'Security Toggle', device: 'Galaxy S23 Ultra', location: 'Lilongwe, MW', time: 'Today, 09:12 AM', status: 'success' },
  { action: 'Failed Purchase', device: 'Web Dashboard', location: 'Mac · 192.168.1.4', time: 'Yesterday, 16:30', status: 'failed' },
  { action: 'Account Access', device: 'Galaxy S23 Ultra', location: 'Lilongwe, MW', time: 'Yesterday, 08:00 AM', status: 'success' },
]

export default function BioPayPage() {
  const { userProfile, user } = useAuth()
  const [devices, setDevices] = useState<BioPayDevice[]>([])
  const [transactions, setTransactions] = useState<BioPayTransaction[]>([])
  const [loading, setLoading] = useState(false)
  const [showRegisterDevice, setShowRegisterDevice] = useState(false)
  const [registering, setRegistering] = useState(false)
  const [newDeviceName, setNewDeviceName] = useState('')
  const [selectedBiometric, setSelectedBiometric] = useState<'fingerprint' | 'face' | 'iris'>('fingerprint')
  const [securityToggles, setSecurityToggles] = useState({
    payments: true,
    transfers: true,
    loanAcceptance: false,
  })

  useEffect(() => {
    if (user && userProfile?.role === 'customer') {
      loadDevices()
      loadTransactions()
    }
  }, [user, userProfile])

  const loadDevices = async () => {
    if (!user) return
    try {
      const q = query(collection(db, 'biopay_devices'), where('userId', '==', user.uid))
      const snapshot = await getDocs(q)
      const devs = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate() || new Date(),
        lastUsed: doc.data().lastUsed?.toDate(),
      } as BioPayDevice))
      setDevices(devs)
    } catch (error) {
      console.error('Error loading devices:', error)
    }
  }

  const loadTransactions = async () => {
    if (!user) return
    try {
      const q = query(collection(db, 'biopay_transactions'), where('userId', '==', user.uid))
      const snapshot = await getDocs(q)
      const txs = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate() || new Date(),
        completedAt: doc.data().completedAt?.toDate(),
      } as BioPayTransaction))
      setTransactions(txs.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime()).slice(0, 10))
    } catch (error) {
      console.error('Error loading transactions:', error)
    }
  }

  const handleRegisterDevice = async () => {
    if (!newDeviceName.trim()) {
      toast.error('Please enter a device name')
      return
    }
    if (!user) {
      toast.error('Not authenticated')
      return
    }

    setRegistering(true)
    try {
      const deviceId = generateDeviceId()
      await addDoc(collection(db, 'biopay_devices'), {
        userId: user.uid,
        deviceName: newDeviceName,
        deviceId,
        biometricType: selectedBiometric,
        status: 'active',
        dailyLimit: 500000,
        createdAt: Timestamp.now(),
        lastUsed: Timestamp.now(),
      })
      toast.success('Device registered successfully!')
      setNewDeviceName('')
      setShowRegisterDevice(false)
      loadDevices()
    } catch (error: any) {
      toast.error(error.message || 'Failed to register device')
    } finally {
      setRegistering(false)
    }
  }

  const handleDeleteDevice = async (deviceId: string) => {
    if (!confirm('Are you sure you want to remove this device?')) return
    try {
      await deleteDoc(doc(db, 'biopay_devices', deviceId))
      toast.success('Device removed')
      loadDevices()
    } catch (error: any) {
      toast.error(error.message || 'Failed to remove device')
    }
  }

  const handleSimulateTransaction = async (deviceId: string) => {
    const device = devices.find(d => d.id === deviceId)
    if (!device) return
    setLoading(true)
    try {
      const approved = await approveBioPayTransaction(device.deviceId, 10000, device.biometricType)
      if (!approved) {
        toast.error('Biometric verification failed')
        return
      }
      if (user) {
        await addDoc(collection(db, 'biopay_transactions'), {
          userId: user.uid,
          deviceId: device.id,
          amount: 10000,
          type: 'transfer',
          biometricVerified: true,
          status: 'approved',
          createdAt: Timestamp.now(),
          completedAt: Timestamp.now(),
        })
      }
      toast.success('Test transaction approved!')
      loadTransactions()
    } catch (error: any) {
      toast.error(error.message || 'Transaction failed')
    } finally {
      setLoading(false)
    }
  }

  const activeDevice = devices[0]

  if (userProfile?.role !== 'customer') {
    return (
      <div className="py-12 text-center">
        <AlertCircle className="mx-auto mb-4 h-12 w-12 text-muted-foreground" />
        <p className="text-muted-foreground">BioPay is only available for customers.</p>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="dipo-section-label mb-1">Security Center</p>
          <h1 className="text-3xl font-bold text-[var(--dipo-navy)]">BioPay Management</h1>
        </div>
        <div className="flex items-center gap-3">
          <Badge variant="green">
            <Shield className="mr-1 h-3 w-3" /> System Secured
          </Badge>
          <button
            onClick={() => setShowRegisterDevice(true)}
            className="button-primary"
          >
            <Plus className="h-4 w-4" /> Enroll New Device
          </button>
        </div>
      </div>

      {/* Device + Security Controls */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          {activeDevice ? (
            <>
              <div className="mb-4 flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--dipo-green-light)]">
                    <Fingerprint className="h-6 w-6 text-[var(--dipo-green)]" />
                  </div>
                  <div>
                    <p className="font-bold">{activeDevice.deviceName}</p>
                    <p className="text-xs text-muted-foreground">Registered &amp; Verified Biometric Anchor</p>
                  </div>
                </div>
                <Badge variant="green">Active</Badge>
              </div>
              <div className="mb-4 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Enrollment Date</span>
                  <span>{activeDevice.createdAt.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Last Authentication</span>
                  <span>Today, 11:45 AM · Lilongwe, MW</span>
                </div>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={() => handleSimulateTransaction(activeDevice.id)}
                  disabled={loading}
                  className="button-outline flex-1 py-2"
                >
                  Test Biometric
                </button>
                <button
                  onClick={() => handleDeleteDevice(activeDevice.id)}
                  className="flex-1 py-2 text-sm font-semibold text-red-600 hover:underline"
                >
                  Revoke Access
                </button>
              </div>
            </>
          ) : (
            <div className="py-8 text-center">
              <Smartphone className="mx-auto mb-3 h-12 w-12 text-muted-foreground" />
              <p className="font-semibold">No device enrolled</p>
              <p className="mt-1 text-sm text-muted-foreground">Register a device to enable BioPay</p>
              <button onClick={() => setShowRegisterDevice(true)} className="button-primary mt-4">
                Enroll Device
              </button>
            </div>
          )}
        </Card>

        <Card>
          <CardTitle className="mb-6">Security Controls</CardTitle>
          {[
            { key: 'payments' as const, label: 'Payments & Purchases', desc: 'Require fingerprint for all merchant transactions' },
            { key: 'transfers' as const, label: 'Money Transfers', desc: 'P2P and Bank transfers over MK 50,000' },
            { key: 'loanAcceptance' as const, label: 'Loan Acceptance', desc: 'Legal digital signature for loan contracts' },
          ].map(({ key, label, desc }) => (
            <div key={key} className="flex items-center justify-between border-b border-border py-4 last:border-0">
              <div>
                <p className="text-sm font-semibold">{label}</p>
                <p className="text-xs text-muted-foreground">{desc}</p>
              </div>
              <button
                onClick={() => setSecurityToggles((t) => ({ ...t, [key]: !t[key] }))}
                className={`relative h-6 w-11 rounded-full transition-colors ${securityToggles[key] ? 'bg-[var(--dipo-green)]' : 'bg-muted'}`}
              >
                <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${securityToggles[key] ? 'translate-x-5' : 'translate-x-0.5'}`} />
              </button>
            </div>
          ))}
        </Card>
      </div>

      {/* Register Device Modal */}
      {showRegisterDevice && (
        <Card className="border-[var(--dipo-navy)]">
          <CardTitle className="mb-4">Register New Device</CardTitle>
          <div className="space-y-4">
            <div>
              <label className="mb-2 block text-sm font-medium">Device Name</label>
              <input
                type="text"
                value={newDeviceName}
                onChange={(e) => setNewDeviceName(e.target.value)}
                placeholder="e.g., Samsung Galaxy S23 Ultra"
                className="dipo-input"
              />
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium">Biometric Type</label>
              <div className="grid grid-cols-3 gap-2">
                {(['fingerprint', 'face', 'iris'] as const).map((type) => (
                  <button
                    key={type}
                    onClick={() => setSelectedBiometric(type)}
                    className={`rounded-xl border-2 p-3 text-xs font-medium capitalize transition ${
                      selectedBiometric === type
                        ? 'border-[var(--dipo-navy)] bg-[#e6eef5]'
                        : 'border-border hover:border-muted-foreground'
                    }`}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex gap-3">
              <button onClick={handleRegisterDevice} disabled={registering} className="button-primary flex-1">
                {registering ? 'Registering...' : 'Register Device'}
              </button>
              <button onClick={() => setShowRegisterDevice(false)} className="button-secondary flex-1">
                Cancel
              </button>
            </div>
          </div>
        </Card>
      )}

      {/* BioPay Journey */}
      <div>
        <h2 className="mb-6 text-xl font-bold text-[var(--dipo-navy)]">BioPay Journey</h2>
        <div className="grid gap-6 md:grid-cols-3">
          {[
            { icon: QrCode, title: 'Step 1: Initiate Payment', desc: 'Scan a QR code or provide your DIPO ID at any merchant.' },
            { icon: ScanFace, title: 'Step 2: Biometric Verification', desc: 'Authenticate with your fingerprint or face on your registered device.' },
            { icon: Zap, title: 'Step 3: Instant Settlement', desc: 'Transaction completes instantly with a receipt sent to your DIPO wallet.' },
          ].map(({ icon: Icon, title, desc }) => (
            <Card key={title}>
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--dipo-cream-dark)]">
                <Icon className="h-6 w-6 text-[var(--dipo-navy)]" />
              </div>
              <CardTitle className="mb-2">{title}</CardTitle>
              <p className="text-sm text-muted-foreground">{desc}</p>
            </Card>
          ))}
        </div>
      </div>

      {/* Auth History */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between mb-0">
          <CardTitle>Recent Authentication History</CardTitle>
          <div className="flex gap-3 text-sm">
            <button className="flex items-center gap-1 font-semibold text-[var(--dipo-navy)] hover:underline">
              <Download className="h-4 w-4" /> Download Logs
            </button>
          </div>
        </CardHeader>
        <CardContent className="mt-4 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left">
                <th className="pb-3 font-semibold text-muted-foreground">Action Type</th>
                <th className="pb-3 font-semibold text-muted-foreground">Device/Channel</th>
                <th className="pb-3 font-semibold text-muted-foreground">Location/IP</th>
                <th className="pb-3 font-semibold text-muted-foreground">Timestamp</th>
                <th className="pb-3 font-semibold text-muted-foreground">Status</th>
              </tr>
            </thead>
            <tbody>
              {(transactions.length > 0
                ? transactions.map((tx) => ({
                    action: tx.type === 'transfer' ? 'Money Transfer' : 'Merchant Payment',
                    device: devices.find(d => d.id === tx.deviceId)?.deviceName || 'Registered Device',
                    location: 'Lilongwe, MW',
                    time: tx.createdAt.toLocaleString(),
                    status: tx.status === 'approved' ? 'success' : 'failed',
                  }))
                : DEMO_AUTH_HISTORY
              ).map((row, i) => (
                <tr key={i} className="border-b border-border last:border-0">
                  <td className="py-3 font-medium">{row.action}</td>
                  <td className="py-3 text-muted-foreground">{row.device}</td>
                  <td className="py-3 text-muted-foreground">{row.location}</td>
                  <td className="py-3 text-muted-foreground">{row.time}</td>
                  <td className="py-3">
                    {row.status === 'success' ? (
                      <span className="flex items-center gap-1 text-[var(--dipo-green)]">
                        <CheckCircle className="h-4 w-4" /> Success
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-red-600">
                        <AlertCircle className="h-4 w-4" /> Failed
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="mt-4 text-center">
            <button className="text-sm font-semibold text-[var(--dipo-navy)] hover:underline">
              View All Authentication History <ChevronRight className="inline h-4 w-4" />
            </button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
