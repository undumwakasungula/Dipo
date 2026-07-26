'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { db } from '@/lib/firebase';
import {
  collection,
  query,
  getDocs,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  where,
  Timestamp,
} from 'firebase/firestore';
import {
  DollarSign,
  Calendar,
  AlertCircle,
  CheckCircle,
  Clock,
  TrendingDown,
  Wallet,
  Download,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  generateRepaymentSchedule,
  processRepayment,
  calculateLoanSummary,
  calculateDaysOverdue,
  LoanRepaymentSchedule,
  LoanDetails,
} from '@/lib/loan-repayment';

export default function LoanRepaymentPage() {
  const { user, userProfile } = useAuth();
  const [activeLoans, setActiveLoans] = useState<any[]>([]);
  const [schedules, setSchedules] = useState<Record<string, LoanRepaymentSchedule[]>>({});
  const [selectedLoan, setSelectedLoan] = useState<any | null>(null);
  const [repaymentAmount, setRepaymentAmount] = useState('');
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    const fetchLoans = async () => {
      if (!user) return;
      try {
        const loansQuery = query(
          collection(db, 'loans'),
          where('userId', '==', user.uid),
          where('status', 'in', ['active', 'defaulted'])
        );

        const loansSnap = await getDocs(loansQuery);
        const loans: any[] = [];

        for (const loanDoc of loansSnap.docs) {
          const loanData = loanDoc.data();
          loans.push({
            id: loanDoc.id,
            ...loanData,
            disbursedDate: loanData.disbursedDate?.toDate(),
            maturityDate: loanData.maturityDate?.toDate(),
          });

          // Fetch repayment schedule
          const scheduleQuery = query(
            collection(db, 'repayment_schedules'),
            where('loanId', '==', loanDoc.id)
          );
          const scheduleSnap = await getDocs(scheduleQuery);
          const scheduleList: LoanRepaymentSchedule[] = [];
          scheduleSnap.forEach((doc) => {
            const data = doc.data();
            scheduleList.push({
              scheduleId: doc.id,
              loanId: data.loanId,
              dueDate: data.dueDate?.toDate(),
              installmentNumber: data.installmentNumber,
              amount: data.amount,
              principalAmount: data.principalAmount,
              interestAmount: data.interestAmount,
              status: data.status,
              paidAmount: data.paidAmount,
              paidDate: data.paidDate?.toDate(),
            });
          });
          setSchedules((prev) => ({
            ...prev,
            [loanDoc.id]: scheduleList,
          }));
        }

        setActiveLoans(loans);
      } catch (error) {
        console.error('Error fetching loans:', error);
        toast.error('Failed to load loans');
      } finally {
        setLoading(false);
      }
    };

    fetchLoans();
  }, [user]);

  const handleRepayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedLoan || !repaymentAmount || !user) {
      toast.error('Please select a loan and enter amount');
      return;
    }

    const amount = parseFloat(repaymentAmount);
    if (amount <= 0) {
      toast.error('Amount must be greater than 0');
      return;
    }

    const schedule = schedules[selectedLoan.id] || [];
    const remaining = schedule.reduce((sum, s) => sum + (s.amount - s.paidAmount), 0);

    if (amount > remaining) {
      toast.error(`Cannot pay more than remaining balance of MWK ${remaining.toFixed(2)}`);
      return;
    }

    setProcessing(true);
    try {
      // Process payment
      const result = processRepayment(selectedLoan, schedule, amount);

      if (!result.success) {
        toast.error(result.message);
        return;
      }

      // Update repayment schedule
      for (const installment of result.updatedSchedule) {
        if (installment.status === 'paid' || installment.status === 'partial') {
          const scheduleRef = doc(db, 'repayment_schedules', installment.scheduleId);
          await updateDoc(scheduleRef, {
            status: installment.status,
            paidAmount: installment.paidAmount,
            paidDate: installment.paidDate ? Timestamp.fromDate(installment.paidDate) : null,
          });
        }
      }

      // Create transaction record
      await setDoc(doc(collection(db, 'repayments')), {
        loanId: selectedLoan.id,
        userId: user.uid,
        amount,
        principalPaid: result.principalPaid,
        interestPaid: result.interestPaid,
        paymentMethod: 'wallet',
        paymentDate: Timestamp.now(),
        transactionId: `REP-${Date.now()}`,
        status: 'success',
        createdAt: Timestamp.now(),
      });

      // Deduct from wallet
      const walletRef = doc(db, 'wallets', user.uid);
      const walletSnap = await getDoc(walletRef);
      if (walletSnap.exists()) {
        await updateDoc(walletRef, {
          balance: Math.max(0, (walletSnap.data().balance || 0) - amount),
          updatedAt: Timestamp.now(),
        });
      }

      // Update loan principal balance
      const loanRef = doc(db, 'loans', selectedLoan.id);
      await updateDoc(loanRef, {
        principalBalance: Math.max(0, (selectedLoan.principalBalance || 0) - result.principalPaid),
        totalRepaid: (selectedLoan.totalRepaid || 0) + amount,
        updatedAt: Timestamp.now(),
      });

      // Check if loan is completed
      const newRemaining = result.updatedSchedule.reduce(
        (sum, s) => sum + (s.amount - s.paidAmount),
        0
      );
      if (newRemaining <= 0) {
        await updateDoc(loanRef, { status: 'completed' });
      }

      toast.success(`Payment of MWK ${amount.toFixed(2)} processed successfully!`);
      setRepaymentAmount('');

      // Refresh data
      setSelectedLoan(null);
      setSchedules((prev) => ({
        ...prev,
        [selectedLoan.id]: result.updatedSchedule,
      }));
    } catch (error) {
      console.error('Error processing repayment:', error);
      toast.error('Failed to process repayment');
    } finally {
      setProcessing(false);
    }
  };

  const getLoanSummary = (loanId: string) => {
    const schedule = schedules[loanId] || [];
    return calculateLoanSummary(activeLoans.find((l) => l.id === loanId), schedule);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-muted-foreground">Loading loans...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Loan Repayment</h1>
        <p className="text-muted-foreground mt-1">Manage and track your loan repayments</p>
      </div>

      {activeLoans.length === 0 ? (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 text-center">
          <AlertCircle className="w-12 h-12 text-blue-600 mx-auto mb-3" />
          <p className="text-lg font-medium text-gray-800">No active loans</p>
          <p className="text-sm text-gray-600 mt-1">You don&apos;t have any active loans to repay</p>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Loans List */}
          <div className="lg:col-span-1 space-y-3">
            <h2 className="font-semibold text-lg">Active Loans</h2>
            {activeLoans.map((loan) => {
              const summary = getLoanSummary(loan.id);
              const isSelected = selectedLoan?.id === loan.id;
              return (
                <button
                  key={loan.id}
                  onClick={() => setSelectedLoan(loan)}
                  className={`w-full text-left p-4 rounded-lg border-2 transition-all ${
                    isSelected
                      ? 'border-blue-600 bg-blue-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-semibold text-sm">{loan.productName || 'Loan'}</h3>
                    <span
                      className={`px-2 py-1 rounded text-xs font-medium ${
                        loan.status === 'defaulted'
                          ? 'bg-red-100 text-red-700'
                          : 'bg-green-100 text-green-700'
                      }`}
                    >
                      {loan.status}
                    </span>
                  </div>
                  <div className="text-sm text-muted-foreground">
                    <p>Amount: MWK {loan.amount.toLocaleString()}</p>
                    <p>Remaining: MWK {summary.totalRemaining.toFixed(2)}</p>
                    <p className="text-xs mt-1 text-gray-500">{summary.paidInstallments}/{summary.totalInstallments} paid</p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Repayment Form & Details */}
          <div className="lg:col-span-2 space-y-6">
            {selectedLoan ? (
              <>
                {/* Summary Cards */}
                <div className="grid gap-4 md:grid-cols-2">
                  {(() => {
                    const summary = getLoanSummary(selectedLoan.id);
                    return (
                      <>
                        <div className="bg-white rounded-lg border p-4">
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-sm font-medium text-muted-foreground">Total Remaining</span>
                            <DollarSign className="w-4 h-4 text-blue-600" />
                          </div>
                          <p className="text-2xl font-bold">MWK {summary.totalRemaining.toFixed(2)}</p>
                          <p className="text-xs text-muted-foreground mt-1">{summary.percentagePaid.toFixed(1)}% paid</p>
                        </div>
                        <div className="bg-white rounded-lg border p-4">
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-sm font-medium text-muted-foreground">Status</span>
                            {summary.overdueInstallments > 0 ? (
                              <AlertCircle className="w-4 h-4 text-red-600" />
                            ) : (
                              <CheckCircle className="w-4 h-4 text-green-600" />
                            )}
                          </div>
                          <p className="text-lg font-bold">
                            {summary.overdueInstallments > 0
                              ? `${summary.overdueInstallments} Overdue`
                              : 'On Track'}
                          </p>
                          <p className="text-xs text-muted-foreground mt-1">
                            {summary.paidInstallments}/{summary.totalInstallments} installments
                          </p>
                        </div>
                      </>
                    );
                  })()}
                </div>

                {/* Repayment Form */}
                <form onSubmit={handleRepayment} className="bg-white rounded-lg border p-6 space-y-4">
                  <h3 className="font-semibold text-lg">Make Payment</h3>
                  <div>
                    <label className="block text-sm font-medium mb-2">Amount (MWK)</label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={repaymentAmount}
                      onChange={(e) => setRepaymentAmount(e.target.value)}
                      placeholder="Enter payment amount"
                      className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={processing}
                    className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 transition"
                  >
                    {processing ? 'Processing...' : 'Make Payment'}
                  </button>
                </form>

                {/* Repayment Schedule */}
                <div className="bg-white rounded-lg border p-6 space-y-4">
                  <h3 className="font-semibold text-lg">Repayment Schedule</h3>
                  <div className="space-y-2 max-h-96 overflow-y-auto">
                    {(schedules[selectedLoan.id] || []).map((installment, idx) => (
                      <div
                        key={idx}
                        className={`p-4 rounded-lg border-2 ${
                          installment.status === 'paid'
                            ? 'bg-green-50 border-green-200'
                            : installment.status === 'overdue'
                            ? 'bg-red-50 border-red-200'
                            : 'bg-gray-50 border-gray-200'
                        }`}
                      >
                        <div className="flex justify-between items-start">
                          <div>
                            <p className="font-medium text-sm">Installment {installment.installmentNumber}</p>
                            <p className="text-xs text-muted-foreground mt-1">
                              Due: {new Date(installment.dueDate).toLocaleDateString()}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="font-semibold text-sm">MWK {installment.amount.toFixed(2)}</p>
                            <p className="text-xs text-muted-foreground">
                              {installment.status === 'paid' ? '✓ Paid' : `${installment.amount - installment.paidAmount} due`}
                            </p>
                          </div>
                        </div>
                        <div className="mt-2 w-full bg-gray-200 rounded h-2">
                          <div
                            className="bg-blue-600 h-2 rounded transition-all"
                            style={{
                              width: `${(installment.paidAmount / installment.amount) * 100}%`,
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            ) : (
              <div className="bg-gray-50 rounded-lg border-2 border-dashed p-12 text-center">
                <Wallet className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                <p className="text-lg font-medium text-gray-800">Select a loan to view details</p>
                <p className="text-sm text-gray-600 mt-1">Choose from your active loans on the left</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
