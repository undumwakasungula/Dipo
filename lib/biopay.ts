/**
 * BioPay Prototype System
 * Simulates biometric authentication and device registration
 */

export interface BioPayDevice {
  id: string;
  userId: string;
  deviceName: string;
  deviceId: string;
  biometricType: 'fingerprint' | 'face' | 'iris';
  status: 'active' | 'inactive' | 'suspended';
  dailyLimit: number;
  createdAt: Date;
  lastUsed?: Date;
}

export interface BioPayTransaction {
  id: string;
  userId: string;
  deviceId: string;
  amount: number;
  recipientId?: string;
  type: 'transfer' | 'payment' | 'withdrawal';
  biometricVerified: boolean;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: Date;
  completedAt?: Date;
}

export interface BioPayCredential {
  id: string;
  userId: string;
  deviceId: string;
  credentialPublicKey: string;
  credentialId: string;
  signCount: number;
  transactionsSigned: number;
  createdAt: Date;
}

// Simulate device registration
export function generateDeviceId(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let result = 'DEVICE-';
  for (let i = 0; i < 12; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

export function generateCredentialId(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  for (let i = 0; i < 32; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

// Simulate biometric verification
export function verifyBiometric(type: 'fingerprint' | 'face' | 'iris'): boolean {
  // In production, this would integrate with device APIs
  // For now, simulate 95% success rate
  return Math.random() < 0.95;
}

// Simulate transaction approval
export async function approveBioPayTransaction(
  deviceId: string,
  amount: number,
  biometricType: 'fingerprint' | 'face' | 'iris'
): Promise<boolean> {
  // Simulate biometric verification delay
  await new Promise(resolve => setTimeout(resolve, 1500));
  
  // Verify biometric
  if (!verifyBiometric(biometricType)) {
    return false;
  }

  return true;
}

// Get daily transaction amount
export function getTodayTransactionAmount(transactions: BioPayTransaction[]): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  return transactions
    .filter(t => {
      const txDate = new Date(t.createdAt);
      txDate.setHours(0, 0, 0, 0);
      return txDate.getTime() === today.getTime() && t.status === 'approved';
    })
    .reduce((sum, t) => sum + t.amount, 0);
}

// Check if transaction exceeds daily limit
export function checkDailyLimit(device: BioPayDevice, newAmount: number, todaysTransactions: BioPayTransaction[]): boolean {
  const todayTotal = getTodayTransactionAmount(todaysTransactions);
  return (todayTotal + newAmount) <= device.dailyLimit;
}
