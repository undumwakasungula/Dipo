import { db } from './firebase';
import { doc, getDoc, setDoc, query, collection, where, getDocs, Timestamp } from 'firebase/firestore';

export interface TrustScoreFactors {
  savingsHistory: number; // 0-200
  repaymentHistory: number; // 0-250
  accountAge: number; // 0-150
  transactionVolume: number; // 0-150
  kycVerification: number; // 0-100
  savingsGroupParticipation: number; // 0-50
  platformBehavior: number; // 0-50
  deviceConsistency: number; // 0-50
}

export interface TrustScore {
  score: number; // 0-1000
  factors: TrustScoreFactors;
  lastUpdated: Date;
  tier: 'bronze' | 'silver' | 'gold' | 'platinum';
  history: Array<{ date: Date; score: number }>;
  recommendations: string[];
}

async function getSavingsHistory(userId: string): Promise<number> {
  try {
    const txQuery = query(
      collection(db, 'transactions'),
      where('userId', '==', userId),
      where('type', '==', 'deposit')
    );
    const txSnap = await getDocs(txQuery);
    let totalDeposits = 0;
    txSnap.forEach((doc) => {
      totalDeposits += doc.data().amount || 0;
    });

    // Score based on total deposits: max 200
    // 1M MWK = 200 points
    return Math.min(Math.floor(totalDeposits / 5000), 200);
  } catch (error) {
    console.error('Error calculating savings history:', error);
    return 0;
  }
}

async function getRepaymentHistory(userId: string): Promise<number> {
  try {
    const loanQuery = query(
      collection(db, 'loans'),
      where('userId', '==', userId)
    );
    const loanSnap = await getDocs(loanQuery);

    let completedLoans = 0;
    let latePayments = 0;
    let totalLoans = 0;

    loanSnap.forEach((doc) => {
      const loan = doc.data();
      totalLoans++;
      if (loan.status === 'completed') {
        completedLoans++;
      }
      if (loan.status === 'late') {
        latePayments++;
      }
    });

    // Score based on on-time repayment rate: max 250
    if (totalLoans === 0) return 0;
    const onTimeRate = (completedLoans - latePayments) / totalLoans;
    return Math.floor(onTimeRate * 250);
  } catch (error) {
    console.error('Error calculating repayment history:', error);
    return 0;
  }
}

async function getAccountAge(userId: string): Promise<number> {
  try {
    const userRef = doc(db, 'users', userId);
    const userSnap = await getDoc(userRef);

    if (!userSnap.exists()) return 0;

    const createdAt = userSnap.data().createdAt?.toDate() || new Date();
    const ageInDays = Math.floor(
      (new Date().getTime() - createdAt.getTime()) / (1000 * 60 * 60 * 24)
    );

    // Score based on account age: max 150
    // 365+ days = 150 points
    return Math.min(Math.floor((ageInDays / 365) * 150), 150);
  } catch (error) {
    console.error('Error calculating account age:', error);
    return 0;
  }
}

async function getTransactionVolume(userId: string): Promise<number> {
  try {
    const txQuery = query(
      collection(db, 'transactions'),
      where('userId', '==', userId)
    );
    const txSnap = await getDocs(txQuery);

    // Score based on transaction count: max 150
    // 50+ transactions = 150 points
    const txCount = txSnap.size;
    return Math.min(Math.floor((txCount / 50) * 150), 150);
  } catch (error) {
    console.error('Error calculating transaction volume:', error);
    return 0;
  }
}

async function getKYCVerification(userId: string): Promise<number> {
  try {
    const userRef = doc(db, 'users', userId);
    const userSnap = await getDoc(userRef);
    
    if (!userSnap.exists()) return 0;
    const kycStatus = userSnap.data().kycStatus;
    
    // Verified = 100, Pending = 20, Rejected = 0
    if (kycStatus === 'verified') return 100;
    if (kycStatus === 'pending') return 20;
    return 0;
  } catch (error) {
    console.error('Error calculating KYC verification:', error);
    return 0;
  }
}

async function getSavingsGroupParticipation(userId: string): Promise<number> {
  try {
    const groupQuery = query(
      collection(db, 'savings_groups'),
      where('members', 'array-contains', userId)
    );
    const groupSnap = await getDocs(groupQuery);
    
    // Score: 1 group = 15 pts, 2+ groups = 50 pts
    const groupCount = groupSnap.size;
    if (groupCount >= 2) return 50;
    if (groupCount === 1) return 25;
    return 0;
  } catch (error) {
    console.error('Error calculating savings group participation:', error);
    return 0;
  }
}

async function getPlatformBehavior(userId: string): Promise<number> {
  try {
    const userRef = doc(db, 'users', userId);
    const userSnap = await getDoc(userRef);
    
    if (!userSnap.exists()) return 0;
    const userData = userSnap.data();
    
    let score = 0;
    // Profile completeness: 20 points max
    if (userData.phone) score += 5;
    if (userData.dateOfBirth) score += 5;
    if (userData.address) score += 5;
    if (userData.nationalId) score += 5;
    
    // Activity consistency: 30 points max (check last login recency)
    const lastLogin = userData.lastLoginAt?.toDate() || new Date(0);
    const daysSinceLogin = Math.floor((new Date().getTime() - lastLogin.getTime()) / (1000 * 60 * 60 * 24));
    if (daysSinceLogin <= 7) score += 30;
    else if (daysSinceLogin <= 30) score += 15;
    
    return Math.min(score, 50);
  } catch (error) {
    console.error('Error calculating platform behavior:', error);
    return 0;
  }
}

async function getDeviceConsistency(userId: string): Promise<number> {
  try {
    const txQuery = query(
      collection(db, 'transactions'),
      where('userId', '==', userId)
    );
    const txSnap = await getDocs(txQuery);
    
    // Track unique devices: consistent device usage = higher score
    const devices = new Set<string>();
    txSnap.forEach((doc) => {
      const deviceId = doc.data().deviceId || 'unknown';
      devices.add(deviceId);
    });
    
    // 1 device = 50 pts, 2 devices = 30 pts, 3+ = 10 pts
    const deviceCount = devices.size;
    if (deviceCount === 1) return 50;
    if (deviceCount === 2) return 30;
    return 10;
  } catch (error) {
    console.error('Error calculating device consistency:', error);
    return 0;
  }
}

function getTier(score: number): 'bronze' | 'silver' | 'gold' | 'platinum' {
  if (score >= 850) return 'platinum';
  if (score >= 700) return 'gold';
  if (score >= 500) return 'silver';
  return 'bronze';
}

function getRecommendations(factors: TrustScoreFactors): string[] {
  const recommendations: string[] = [];
  
  if (factors.kycVerification < 50) {
    recommendations.push('Complete KYC verification to improve your score');
  }
  if (factors.savingsHistory < 100) {
    recommendations.push('Increase your savings to build credit history');
  }
  if (factors.repaymentHistory < 125) {
    recommendations.push('Make timely loan repayments to boost your score');
  }
  if (factors.savingsGroupParticipation === 0) {
    recommendations.push('Join a savings group to increase financial engagement');
  }
  if (factors.platformBehavior < 25) {
    recommendations.push('Keep your profile complete and log in regularly');
  }
  
  return recommendations;
}

export async function calculateTrustScore(userId: string): Promise<TrustScore> {
  const [savingsHistory, repaymentHistory, accountAge, transactionVolume, kycVerification, savingsGroupParticipation, platformBehavior, deviceConsistency] =
    await Promise.all([
      getSavingsHistory(userId),
      getRepaymentHistory(userId),
      getAccountAge(userId),
      getTransactionVolume(userId),
      getKYCVerification(userId),
      getSavingsGroupParticipation(userId),
      getPlatformBehavior(userId),
      getDeviceConsistency(userId),
    ]);

  const factors: TrustScoreFactors = {
    savingsHistory,
    repaymentHistory,
    accountAge,
    transactionVolume,
    kycVerification,
    savingsGroupParticipation,
    platformBehavior,
    deviceConsistency,
  };

  const score = Object.values(factors).reduce((a, b) => a + b, 0);
  const tier = getTier(score);
  const recommendations = getRecommendations(factors);

  const trustScore: TrustScore = {
    score,
    factors,
    lastUpdated: new Date(),
    tier,
    history: [],
    recommendations,
  };

  // Save to Firestore
  await setDoc(doc(db, 'trust_scores', userId), {
    ...trustScore,
    lastUpdated: Timestamp.now(),
  });

  return trustScore;
}

export async function getTrustScore(userId: string): Promise<TrustScore | null> {
  try {
    const scoreRef = doc(db, 'trust_scores', userId);
    const scoreSnap = await getDoc(scoreRef);

    if (!scoreSnap.exists()) {
      return await calculateTrustScore(userId);
    }

    const data = scoreSnap.data();
    return {
      score: data.score,
      factors: data.factors,
      lastUpdated: data.lastUpdated?.toDate() || new Date(),
      tier: data.tier,
    };
  } catch (error) {
    console.error('Error fetching trust score:', error);
    return null;
  }
}

export async function recalculateTrustScore(userId: string): Promise<TrustScore> {
  return await calculateTrustScore(userId);
}
