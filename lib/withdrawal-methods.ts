import { db } from './firebase';
import { collection, addDoc, Timestamp } from 'firebase/firestore';

export interface WithdrawalRequest {
  id?: string;
  userId: string;
  amount: number;
  method: 'airtel' | 'tnm' | 'bank' | 'cash';
  phone?: string;
  bankAccount?: string;
  bankName?: string;
  status: 'pending' | 'approved' | 'completed' | 'rejected';
  requestedAt?: Date;
  completedAt?: Date;
}

export async function requestWithdrawal(request: Omit<WithdrawalRequest, 'id' | 'requestedAt'>): Promise<string> {
  try {
    const docRef = await addDoc(collection(db, 'withdrawal_requests'), {
      ...request,
      requestedAt: Timestamp.now(),
    });
    return docRef.id;
  } catch (error) {
    console.error('Error requesting withdrawal:', error);
    throw new Error('Failed to request withdrawal');
  }
}
