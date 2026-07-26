'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/lib/auth-context';
import { toast } from 'sonner';
import {
  Smartphone,
  Fingerprint,
  Smile,
  Eye,
  Plus,
  Trash2,
  Lock,
  CheckCircle,
  AlertCircle,
  Clock,
} from 'lucide-react';
import { db } from '@/lib/firebase';
import { collection, query, where, getDocs, addDoc, deleteDoc, doc, Timestamp } from 'firebase/firestore';
import { BioPayDevice, BioPayTransaction, generateDeviceId, approveBioPayTransaction } from '@/lib/biopay';

export default function BioPayPage() {
  const { userProfile, user } = useAuth();
  const [devices, setDevices] = useState<BioPayDevice[]>([]);
  const [transactions, setTransactions] = useState<BioPayTransaction[]>([]);
  const [loading, setLoading] = useState(false);
  const [showRegisterDevice, setShowRegisterDevice] = useState(false);
  const [registering, setRegistering] = useState(false);
  const [newDeviceName, setNewDeviceName] = useState('');
  const [selectedBiometric, setSelectedBiometric] = useState<'fingerprint' | 'face' | 'iris'>('fingerprint');

  useEffect(() => {
    if (user && userProfile?.role === 'customer') {
      loadDevices();
      loadTransactions();
    }
  }, [user, userProfile]);

  const loadDevices = async () => {
    if (!user) return;
    try {
      const q = query(collection(db, 'biopay_devices'), where('userId', '==', user.uid));
      const snapshot = await getDocs(q);
      const devs = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate() || new Date(),
        lastUsed: doc.data().lastUsed?.toDate(),
      } as BioPayDevice));
      setDevices(devs);
    } catch (error) {
      console.error('Error loading devices:', error);
    }
  };

  const loadTransactions = async () => {
    if (!user) return;
    try {
      const q = query(collection(db, 'biopay_transactions'), where('userId', '==', user.uid));
      const snapshot = await getDocs(q);
      const txs = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate() || new Date(),
        completedAt: doc.data().completedAt?.toDate(),
      } as BioPayTransaction));
      setTransactions(txs.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime()).slice(0, 10));
    } catch (error) {
      console.error('Error loading transactions:', error);
    }
  };

  const handleRegisterDevice = async () => {
    if (!newDeviceName.trim()) {
      toast.error('Please enter a device name');
      return;
    }

    if (!user) {
      toast.error('Not authenticated');
      return;
    }

    setRegistering(true);
    try {
      const deviceId = generateDeviceId();
      
      await addDoc(collection(db, 'biopay_devices'), {
        userId: user.uid,
        deviceName: newDeviceName,
        deviceId,
        biometricType: selectedBiometric,
        status: 'active',
        dailyLimit: 50000,
        createdAt: Timestamp.now(),
        lastUsed: null,
      });

      toast.success('Device registered successfully!');
      setNewDeviceName('');
      setShowRegisterDevice(false);
      loadDevices();
    } catch (error: any) {
      toast.error(error.message || 'Failed to register device');
    } finally {
      setRegistering(false);
    }
  };

  const handleDeleteDevice = async (deviceId: string) => {
    if (!confirm('Are you sure you want to remove this device?')) return;

    try {
      await deleteDoc(doc(db, 'biopay_devices', deviceId));
      toast.success('Device removed');
      loadDevices();
    } catch (error: any) {
      toast.error(error.message || 'Failed to remove device');
    }
  };

  const handleSimulateTransaction = async (deviceId: string) => {
    const device = devices.find(d => d.id === deviceId);
    if (!device) return;

    setLoading(true);
    try {
      // Simulate biometric verification
      const approved = await approveBioPayTransaction(device.deviceId, 10000, device.biometricType);

      if (!approved) {
        toast.error('Biometric verification failed');
        return;
      }

      // Create transaction record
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
        });
      }

      toast.success('Test transaction approved!');
      loadTransactions();
    } catch (error: any) {
      toast.error(error.message || 'Transaction failed');
    } finally {
      setLoading(false);
    }
  };

  const biometricIcons = {
    fingerprint: Fingerprint,
    face: Smile,
    iris: Eye,
  };

  if (userProfile?.role !== 'customer') {
    return (
      <div className="text-center py-12">
        <AlertCircle className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
        <p className="text-muted-foreground">BioPay is only available for customers.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">BioPay</h1>
        <p className="text-muted-foreground">Register and manage your biometric payment devices</p>
      </div>

      {/* Register Device */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-semibold">Devices</h2>
          {!showRegisterDevice && (
            <button
              onClick={() => setShowRegisterDevice(true)}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition"
            >
              <Plus className="w-4 h-4" />
              Register Device
            </button>
          )}
        </div>

        {showRegisterDevice && (
          <div className="bg-gray-50 rounded-lg p-4 mb-4 space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Device Name</label>
              <input
                type="text"
                value={newDeviceName}
                onChange={(e) => setNewDeviceName(e.target.value)}
                placeholder="e.g., My iPhone, Work Phone"
                className="input w-full"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-3">Biometric Type</label>
              <div className="grid grid-cols-3 gap-2">
                {(['fingerprint', 'face', 'iris'] as const).map(type => {
                  const Icon = biometricIcons[type];
                  return (
                    <button
                      key={type}
                      onClick={() => setSelectedBiometric(type)}
                      className={`p-3 rounded-lg border-2 transition flex flex-col items-center gap-2 ${
                        selectedBiometric === type
                          ? 'border-blue-600 bg-blue-50'
                          : 'border-gray-300 hover:border-gray-400'
                      }`}
                    >
                      <Icon className="w-6 h-6" />
                      <span className="text-xs font-medium capitalize">{type}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex gap-2">
              <button
                onClick={handleRegisterDevice}
                disabled={registering}
                className="flex-1 button-primary"
              >
                {registering ? 'Registering...' : 'Register Device'}
              </button>
              <button
                onClick={() => setShowRegisterDevice(false)}
                className="flex-1 button-secondary"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {devices.length === 0 ? (
          <div className="text-center py-8">
            <Smartphone className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
            <p className="text-muted-foreground">No devices registered yet</p>
            <p className="text-sm text-muted-foreground mt-1">Register a device to enable BioPay</p>
          </div>
        ) : (
          <div className="space-y-3">
            {devices.map(device => {
              const Icon = biometricIcons[device.biometricType];
              return (
                <div key={device.id} className="border border-gray-200 rounded-lg p-4 flex items-start justify-between">
                  <div className="flex items-start gap-3 flex-1">
                    <div className="p-2 bg-blue-100 rounded-lg">
                      <Icon className="w-5 h-5 text-blue-600" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold">{device.deviceName}</h3>
                      <p className="text-xs text-muted-foreground">{device.deviceId}</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        Daily Limit: MWK {device.dailyLimit.toLocaleString()}
                      </p>
                      <div className="flex items-center gap-2 mt-2">
                        <span
                          className={`text-xs px-2 py-1 rounded-full ${
                            device.status === 'active'
                              ? 'bg-green-100 text-green-800'
                              : 'bg-gray-100 text-gray-800'
                          }`}
                        >
                          {device.status === 'active' ? 'Active' : 'Inactive'}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleSimulateTransaction(device.id)}
                      disabled={loading}
                      className="px-3 py-2 bg-green-100 text-green-700 text-sm rounded hover:bg-green-200 transition disabled:opacity-50"
                    >
                      Test Pay
                    </button>
                    <button
                      onClick={() => handleDeleteDevice(device.id)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded transition"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Recent Transactions */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h2 className="text-lg font-semibold mb-4">Recent BioPay Transactions</h2>

        {transactions.length === 0 ? (
          <div className="text-center py-8">
            <Clock className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
            <p className="text-muted-foreground">No transactions yet</p>
          </div>
        ) : (
          <div className="space-y-3">
            {transactions.map(tx => {
              const device = devices.find(d => d.id === tx.deviceId);
              return (
                <div key={tx.id} className="border border-gray-200 rounded-lg p-4 flex items-center justify-between">
                  <div className="flex items-center gap-3 flex-1">
                    {tx.status === 'approved' ? (
                      <CheckCircle className="w-5 h-5 text-green-600" />
                    ) : (
                      <AlertCircle className="w-5 h-5 text-yellow-600" />
                    )}
                    <div>
                      <p className="font-medium">MWK {tx.amount.toLocaleString()}</p>
                      <p className="text-xs text-muted-foreground">
                        {device?.deviceName} • {tx.createdAt.toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`text-sm px-3 py-1 rounded-full ${
                      tx.status === 'approved'
                        ? 'bg-green-100 text-green-800'
                        : 'bg-yellow-100 text-yellow-800'
                    }`}
                  >
                    {tx.status.charAt(0).toUpperCase() + tx.status.slice(1)}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* How BioPay Works */}
      <div className="bg-blue-50 rounded-lg border border-blue-200 p-6">
        <h3 className="font-semibold text-blue-900 mb-3">How BioPay Works</h3>
        <ul className="space-y-2 text-sm text-blue-800">
          <li className="flex items-start gap-2">
            <span className="font-bold">1.</span>
            <span>Register your device with fingerprint, face, or iris recognition</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="font-bold">2.</span>
            <span>Set daily transaction limits for security</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="font-bold">3.</span>
            <span>Use your device to authenticate payments instantly</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="font-bold">4.</span>
            <span>Monitor all transactions in real-time</span>
          </li>
        </ul>
      </div>
    </div>
  );
}
