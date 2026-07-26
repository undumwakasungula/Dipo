import { doc, updateDoc, collection, addDoc, Timestamp, query, where, getDocs } from 'firebase/firestore';
import { db } from './firebase';

export interface RepaymentRecording {
  loanId: string;
  scheduleId: string;
  amount: number;
  paymentMethod: 'cash' | 'wallet' | 'bank_transfer' | 'check';
  notes?: string;
  recordedBy: string;
  recordedAt: Date;
}

// Record repayment from loan officer
export async function recordRepayment(
  loanId: string,
  scheduleId: string,
  amount: number,
  paymentMethod: string,
  loanOfficerId: string,
  notes?: string
): Promise<void> {
  try {
    // Get current schedule
    const scheduleRef = doc(db, 'repayment_schedules', scheduleId);
    const scheduleDoc = await (await import('firebase/firestore')).getDoc(scheduleRef);

    if (!scheduleDoc.exists()) {
      throw new Error('Schedule not found');
    }

    const scheduleData = scheduleDoc.data();
    const newPaidAmount = (scheduleData.paidAmount || 0) + amount;
    const status = newPaidAmount >= scheduleData.amount ? 'paid' : 'partial';

    // Update schedule
    await updateDoc(scheduleRef, {
      paidAmount: newPaidAmount,
      status,
      paidDate: Timestamp.now(),
    });

    // Create repayment record
    await addDoc(collection(db, 'repayments'), {
      loanId,
      scheduleId,
      amount,
      paymentMethod,
      recordedBy: loanOfficerId,
      notes,
      recordedAt: Timestamp.now(),
    });

    // Update loan total repaid
    const loanRef = doc(db, 'loans', loanId);
    const loanDoc = await (await import('firebase/firestore')).getDoc(loanRef);
    if (loanDoc.exists()) {
      const currentTotal = loanDoc.data().totalRepaid || 0;
      await updateDoc(loanRef, {
        totalRepaid: currentTotal + amount,
      });
    }
  } catch (error) {
    console.error('Error recording repayment:', error);
    throw error;
  }
}

// Request more information from customer
export async function requestMoreInformation(
  applicationId: string,
  loanOfficerId: string,
  requiredInfo: string[]
): Promise<void> {
  try {
    await updateDoc(doc(db, 'loan_applications', applicationId), {
      status: 'info_requested',
      requestedInfo: requiredInfo,
      requestedBy: loanOfficerId,
      requestedAt: Timestamp.now(),
    });

    // Add notification for customer
    const appDoc = await (await import('firebase/firestore')).getDoc(doc(db, 'loan_applications', applicationId));
    if (appDoc.exists()) {
      const customerId = appDoc.data().customerId;
      await addDoc(collection(db, 'notifications'), {
        userId: customerId,
        type: 'info_requested',
        title: 'Additional Information Needed',
        message: `We need ${requiredInfo.join(', ')} to process your loan application.`,
        status: 'unread',
        createdAt: Timestamp.now(),
      });
    }
  } catch (error) {
    console.error('Error requesting information:', error);
    throw error;
  }
}

// View customer loan details
export async function getCustomerLoanDetails(customerId: string) {
  try {
    const loansQuery = query(
      collection(db, 'loans'),
      where('userId', '==', customerId)
    );

    const loansSnap = await getDocs(loansQuery);
    const loans: any[] = [];

    for (const loanDoc of loansSnap.docs) {
      const loanData = loanDoc.data();

      // Get repayment schedule
      const scheduleQuery = query(
        collection(db, 'repayment_schedules'),
        where('loanId', '==', loanDoc.id)
      );
      const scheduleSnap = await getDocs(scheduleQuery);
      const schedule = scheduleSnap.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        dueDate: doc.data().dueDate?.toDate(),
        paidDate: doc.data().paidDate?.toDate(),
      }));

      loans.push({
        id: loanDoc.id,
        ...loanData,
        disbursedDate: loanData.disbursedDate?.toDate(),
        maturityDate: loanData.maturityDate?.toDate(),
        schedule,
      });
    }

    return loans;
  } catch (error) {
    console.error('Error fetching customer loans:', error);
    throw error;
  }
}

// Update loan status
export async function updateLoanStatus(
  loanId: string,
  status: 'active' | 'completed' | 'defaulted',
  reason?: string
): Promise<void> {
  try {
    await updateDoc(doc(db, 'loans', loanId), {
      status,
      statusReason: reason,
      statusUpdatedAt: Timestamp.now(),
    });
  } catch (error) {
    console.error('Error updating loan status:', error);
    throw error;
  }
}

// Calculate loan summary
export function calculateLoanSummary(loanData: any) {
  const remainingBalance = loanData.amount - loanData.totalRepaid;
  const totalRepaid = loanData.totalRepaid || 0;
  const repaymentPercentage = (totalRepaid / loanData.amount) * 100;

  return {
    loanAmount: loanData.amount,
    totalRepaid,
    remainingBalance: Math.max(0, remainingBalance),
    repaymentPercentage: Math.min(100, repaymentPercentage),
    status: loanData.status,
  };
}

// Get overdue summary
export async function getOverdueLoans(organizationId?: string) {
  try {
    let schedulesQuery;

    if (organizationId) {
      schedulesQuery = query(
        collection(db, 'repayment_schedules'),
        where('status', '==', 'overdue')
      );
    } else {
      schedulesQuery = query(
        collection(db, 'repayment_schedules'),
        where('status', '==', 'overdue')
      );
    }

    const schedulesSnap = await getDocs(schedulesQuery);
    const overdueSchedules = schedulesSnap.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      dueDate: doc.data().dueDate?.toDate(),
    }));

    return overdueSchedules;
  } catch (error) {
    console.error('Error fetching overdue loans:', error);
    throw error;
  }
}
