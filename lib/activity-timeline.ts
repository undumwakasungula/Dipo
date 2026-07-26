import { db } from './firebase';
import { collection, query, where, getDocs, addDoc, Timestamp, orderBy, limit } from 'firebase/firestore';

export interface ActivityLog {
  id?: string;
  userId: string;
  type: 'deposit' | 'withdrawal' | 'loan_application' | 'loan_repayment' | 'transfer' | 'kyc_update' | 'goal_update' | 'login';
  title: string;
  description: string;
  amount?: number;
  metadata?: Record<string, any>;
  createdAt?: Date;
}

export async function logActivity(activity: Omit<ActivityLog, 'id' | 'createdAt'>): Promise<void> {
  try {
    await addDoc(collection(db, 'activity_logs'), {
      ...activity,
      createdAt: Timestamp.now(),
    });
  } catch (error) {
    console.error('Error logging activity:', error);
  }
}

export async function getUserActivityTimeline(userId: string, limitCount = 20): Promise<ActivityLog[]> {
  try {
    const q = query(
      collection(db, 'activity_logs'),
      where('userId', '==', userId),
      orderBy('createdAt', 'desc'),
      limit(limitCount)
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      createdAt: doc.data().createdAt?.toDate(),
    })) as ActivityLog[];
  } catch (error) {
    console.error('Error getting activity timeline:', error);
    return [];
  }
}
