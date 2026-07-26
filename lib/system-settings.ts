import { db } from './firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';

export interface SystemSettings {
  trustScoreWeights: {
    savingsHistory: number;
    repaymentHistory: number;
    accountAge: number;
    transactionVolume: number;
    kycVerification: number;
  };
  loanDefaults: {
    minAmount: number;
    maxAmount: number;
    defaultRate: number;
    defaultTenure: number;
  };
  kycRequirements: {
    requireNationalId: boolean;
    requireSelfie: boolean;
    requireAddressProof: boolean;
    requireBusinessCert: boolean;
  };
}

export async function getSystemSettings(): Promise<SystemSettings> {
  const docRef = doc(db, 'system_settings', 'global');
  const docSnap = await getDoc(docRef);
  return docSnap.data() as SystemSettings || getDefaultSettings();
}

export async function updateSystemSettings(settings: Partial<SystemSettings>): Promise<void> {
  const docRef = doc(db, 'system_settings', 'global');
  await setDoc(docRef, settings, { merge: true });
}

export function getDefaultSettings(): SystemSettings {
  return {
    trustScoreWeights: {
      savingsHistory: 200,
      repaymentHistory: 250,
      accountAge: 150,
      transactionVolume: 150,
      kycVerification: 100,
    },
    loanDefaults: {
      minAmount: 50000,
      maxAmount: 5000000,
      defaultRate: 12,
      defaultTenure: 24,
    },
    kycRequirements: {
      requireNationalId: true,
      requireSelfie: true,
      requireAddressProof: false,
      requireBusinessCert: false,
    },
  };
}
