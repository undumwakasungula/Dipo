import { db } from './firebase';
import { collection, query, where, getDocs, addDoc, updateDoc, deleteDoc, doc, Timestamp } from 'firebase/firestore';

export interface LoanProduct {
  id?: string;
  organizationId: string;
  name: string;
  description: string;
  minAmount: number;
  maxAmount: number;
  interestRate: number;
  tenure: number; // in months
  processingFee: number; // percentage
  active: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export async function createLoanProduct(organizationId: string, product: Omit<LoanProduct, 'id' | 'organizationId'>): Promise<string> {
  try {
    const docRef = await addDoc(collection(db, 'loan_products'), {
      organizationId,
      ...product,
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
    });
    return docRef.id;
  } catch (error) {
    console.error('Error creating loan product:', error);
    throw new Error('Failed to create loan product');
  }
}

export async function getLoanProducts(organizationId: string): Promise<LoanProduct[]> {
  try {
    const q = query(
      collection(db, 'loan_products'),
      where('organizationId', '==', organizationId)
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      createdAt: doc.data().createdAt?.toDate(),
      updatedAt: doc.data().updatedAt?.toDate(),
    })) as LoanProduct[];
  } catch (error) {
    console.error('Error getting loan products:', error);
    return [];
  }
}

export async function updateLoanProduct(productId: string, updates: Partial<LoanProduct>): Promise<void> {
  try {
    await updateDoc(doc(db, 'loan_products', productId), {
      ...updates,
      updatedAt: Timestamp.now(),
    });
  } catch (error) {
    console.error('Error updating loan product:', error);
    throw new Error('Failed to update loan product');
  }
}

export async function deleteLoanProduct(productId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'loan_products', productId));
  } catch (error) {
    console.error('Error deleting loan product:', error);
    throw new Error('Failed to delete loan product');
  }
}

export function calculateMonthlyPayment(principal: number, annualRate: number, months: number): number {
  const monthlyRate = annualRate / 100 / 12;
  if (monthlyRate === 0) return principal / months;
  return (principal * monthlyRate * Math.pow(1 + monthlyRate, months)) / (Math.pow(1 + monthlyRate, months) - 1);
}

export function calculateTotalInterest(principal: number, annualRate: number, months: number): number {
  const monthlyPayment = calculateMonthlyPayment(principal, annualRate, months);
  return monthlyPayment * months - principal;
}
