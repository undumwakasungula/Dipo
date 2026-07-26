import { db } from './firebase';
import { collection, query, where, getDocs, addDoc, updateDoc, deleteDoc, doc, Timestamp } from 'firebase/firestore';

export interface SavingsGoal {
  id?: string;
  userId: string;
  name: string;
  description: string;
  targetAmount: number;
  currentAmount: number;
  deadline: Date;
  category: 'education' | 'emergency' | 'home' | 'business' | 'other';
  status: 'active' | 'completed' | 'abandoned';
  createdAt?: Date;
  updatedAt?: Date;
}

export async function createSavingsGoal(goal: Omit<SavingsGoal, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> {
  try {
    const docRef = await addDoc(collection(db, 'savings_goals'), {
      ...goal,
      deadline: Timestamp.fromDate(goal.deadline),
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
    });
    return docRef.id;
  } catch (error) {
    console.error('Error creating savings goal:', error);
    throw new Error('Failed to create savings goal');
  }
}

export async function getUserSavingsGoals(userId: string): Promise<SavingsGoal[]> {
  try {
    const q = query(collection(db, 'savings_goals'), where('userId', '==', userId));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      deadline: doc.data().deadline?.toDate(),
      createdAt: doc.data().createdAt?.toDate(),
      updatedAt: doc.data().updatedAt?.toDate(),
    })) as SavingsGoal[];
  } catch (error) {
    console.error('Error getting savings goals:', error);
    return [];
  }
}

export async function updateSavingsGoal(goalId: string, updates: Partial<SavingsGoal>): Promise<void> {
  try {
    const updateData: any = { ...updates };
    if (updates.deadline) {
      updateData.deadline = Timestamp.fromDate(updates.deadline);
    }
    updateData.updatedAt = Timestamp.now();
    
    await updateDoc(doc(db, 'savings_goals', goalId), updateData);
  } catch (error) {
    console.error('Error updating savings goal:', error);
    throw new Error('Failed to update savings goal');
  }
}

export async function deleteSavingsGoal(goalId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'savings_goals', goalId));
  } catch (error) {
    console.error('Error deleting savings goal:', error);
    throw new Error('Failed to delete savings goal');
  }
}

export function calculateProgressPercentage(current: number, target: number): number {
  if (target === 0) return 0;
  return Math.min(Math.round((current / target) * 100), 100);
}

export function calculateDaysRemaining(deadline: Date): number {
  const now = new Date();
  const diff = deadline.getTime() - now.getTime();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}
