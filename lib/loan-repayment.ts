import { Timestamp } from 'firebase/firestore';

export interface LoanRepaymentSchedule {
  scheduleId: string;
  loanId: string;
  dueDate: Date;
  installmentNumber: number;
  amount: number;
  principalAmount: number;
  interestAmount: number;
  status: 'pending' | 'paid' | 'overdue' | 'partial';
  paidAmount: number;
  paidDate?: Date;
  notes?: string;
}

export interface LoanRepayment {
  id: string;
  loanId: string;
  userId: string;
  amount: number;
  principalPaid: number;
  interestPaid: number;
  paymentMethod: 'wallet' | 'bank_transfer' | 'cash';
  paymentDate: Date;
  transactionId: string;
  status: 'success' | 'failed' | 'pending';
  notes?: string;
  createdAt: Date;
}

export interface LoanDetails extends Record<string, any> {
  id: string;
  userId: string;
  productId: string;
  amount: number;
  principalBalance: number;
  interestRate: number;
  repaymentPeriod: number; // months
  disbursedDate: Date;
  maturityDate: Date;
  status: 'active' | 'completed' | 'defaulted' | 'approved';
  totalRepaid: number;
  nextDueDate?: Date;
  daysOverdue?: number;
}

// Calculate monthly payment using amortization formula
export function calculateMonthlyPayment(
  principal: number,
  annualRate: number,
  months: number
): number {
  const monthlyRate = annualRate / 100 / 12;
  if (monthlyRate === 0) {
    return principal / months;
  }
  return (
    (principal *
      (monthlyRate * Math.pow(1 + monthlyRate, months))) /
    (Math.pow(1 + monthlyRate, months) - 1)
  );
}

// Generate repayment schedule
export function generateRepaymentSchedule(
  loanId: string,
  principal: number,
  annualRate: number,
  months: number,
  startDate: Date
): LoanRepaymentSchedule[] {
  const schedule: LoanRepaymentSchedule[] = [];
  const monthlyPayment = calculateMonthlyPayment(principal, annualRate, months);
  let remainingPrincipal = principal;

  for (let i = 1; i <= months; i++) {
    const dueDate = new Date(startDate);
    dueDate.setMonth(dueDate.getMonth() + i);

    const interestPayment = (remainingPrincipal * annualRate) / 100 / 12;
    const principalPayment = monthlyPayment - interestPayment;

    schedule.push({
      scheduleId: `${loanId}-${i}`,
      loanId,
      dueDate,
      installmentNumber: i,
      amount: monthlyPayment,
      principalAmount: principalPayment,
      interestAmount: interestPayment,
      status: 'pending',
      paidAmount: 0,
    });

    remainingPrincipal -= principalPayment;
  }

  return schedule;
}

// Check if loan is overdue
export function checkIfOverdue(nextDueDate: Date): boolean {
  return new Date() > nextDueDate;
}

// Calculate days overdue
export function calculateDaysOverdue(dueDate: Date): number {
  const today = new Date();
  if (today <= dueDate) return 0;
  return Math.floor((today.getTime() - dueDate.getTime()) / (1000 * 60 * 60 * 24));
}

// Process loan payment
export function processRepayment(
  loan: LoanDetails,
  schedule: LoanRepaymentSchedule[],
  amount: number
): {
  success: boolean;
  message: string;
  principalPaid: number;
  interestPaid: number;
  updatedSchedule: LoanRepaymentSchedule[];
} {
  if (amount <= 0) {
    return {
      success: false,
      message: 'Payment amount must be greater than 0',
      principalPaid: 0,
      interestPaid: 0,
      updatedSchedule: schedule,
    };
  }

  let remainingAmount = amount;
  let principalPaid = 0;
  let interestPaid = 0;
  const updatedSchedule = JSON.parse(JSON.stringify(schedule));

  // Process overdue installments first
  for (const installment of updatedSchedule) {
    if (remainingAmount <= 0) break;
    if (installment.status === 'paid') continue;

    const owed = installment.amount - installment.paidAmount;
    if (owed <= 0) continue;

    const payment = Math.min(remainingAmount, owed);
    const interestRatio = installment.interestAmount / installment.amount;
    const interestPayment = payment * interestRatio;
    const principalPayment = payment - interestPayment;

    installment.paidAmount += payment;
    installment.paidDate = new Date();
    installment.status =
      installment.paidAmount >= installment.amount ? 'paid' : 'partial';

    remainingAmount -= payment;
    interestPaid += interestPayment;
    principalPaid += principalPayment;
  }

  return {
    success: true,
    message: `Payment processed. Principal: MWK ${principalPaid.toFixed(2)}, Interest: MWK ${interestPaid.toFixed(2)}`,
    principalPaid,
    interestPaid,
    updatedSchedule,
  };
}

// Calculate loan summary
export function calculateLoanSummary(
  loan: LoanDetails,
  schedule: LoanRepaymentSchedule[]
) {
  const totalScheduled = schedule.reduce((sum, s) => sum + s.amount, 0);
  const totalPaid = schedule.reduce((sum, s) => sum + s.paidAmount, 0);
  const totalRemaining = totalScheduled - totalPaid;
  const paidInstallments = schedule.filter((s) => s.status === 'paid').length;
  const overdueInstallments = schedule.filter(
    (s) => s.status === 'pending' && new Date() > s.dueDate
  ).length;

  return {
    totalScheduled,
    totalPaid,
    totalRemaining,
    percentagePaid: (totalPaid / totalScheduled) * 100,
    paidInstallments,
    totalInstallments: schedule.length,
    overdueInstallments,
    nextDueDate: schedule.find((s) => s.status !== 'paid')?.dueDate,
  };
}
