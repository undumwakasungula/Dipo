import { db } from './firebase';
import { collection, query, where, getDocs, addDoc, doc, Timestamp, updateDoc } from 'firebase/firestore';

export interface DividendDistribution {
  id?: string;
  groupId: string;
  totalAmount: number;
  perMemberAmount: number;
  distributedDate: Date;
  distributedBy: string;
  members: Record<string, number>;
  createdAt?: Date;
}

export async function distributeDividends(distribution: Omit<DividendDistribution, 'id' | 'createdAt'>): Promise<string> {
  const docRef = await addDoc(collection(db, 'dividend_distributions'), {
    ...distribution,
    distributedDate: Timestamp.fromDate(distribution.distributedDate),
    createdAt: Timestamp.now(),
  });

  // Update member wallets
  for (const [memberId, amount] of Object.entries(distribution.members)) {
    const memberRef = doc(db, 'users', memberId);
    const userSnap = await getDocs(query(collection(db, 'users'), where('id', '==', memberId)));
    if (!userSnap.empty) {
      const currentBalance = userSnap.docs[0].data().walletBalance || 0;
      await updateDoc(memberRef, {
        walletBalance: currentBalance + amount,
      });
    }
  }

  return docRef.id;
}

export async function getGroupDividends(groupId: string): Promise<DividendDistribution[]> {
  const q = query(collection(db, 'dividend_distributions'), where('groupId', '==', groupId));
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data(),
    distributedDate: doc.data().distributedDate?.toDate(),
    createdAt: doc.data().createdAt?.toDate(),
  })) as DividendDistribution[];
}
