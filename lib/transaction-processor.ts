import { Timestamp } from 'firebase/firestore';

export interface Transaction {
  id: string;
  userId: string;
  type: 'transfer' | 'deposit' | 'withdrawal' | 'repayment' | 'loan_disbursement' | 'savings_debit' | 'savings_credit';
  amount: number;
  currency: string;
  status: 'pending' | 'processing' | 'completed' | 'failed' | 'cancelled';
  method: 'wallet' | 'bank_transfer' | 'cash' | 'mobile_money' | 'savings_group';
  description: string;
  recipientId?: string;
  recipientName?: string;
  recipientPhone?: string;
  loanId?: string;
  savingsGoalId?: string;
  savingsGroupId?: string;
  referenceNumber: string;
  createdAt: Date;
  processedAt?: Date;
  completedAt?: Date;
  failureReason?: string;
  retryCount: number;
  maxRetries: number;
  metadata?: Record<string, any>;
}

export interface TransactionResult {
  success: boolean;
  transactionId?: string;
  message: string;
  transaction?: Transaction;
  error?: string;
}

// Generate unique reference number
export function generateReferenceNumber(prefix: string): string {
  const timestamp = Date.now().toString().slice(-6);
  const random = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `${prefix}-${timestamp}-${random}`;
}

// Validate transaction amount
export function validateAmount(amount: number, minAmount = 0, maxAmount = 10000000): boolean {
  return amount > minAmount && amount <= maxAmount;
}

// Check daily transaction limit
export function checkDailyLimit(
  dailyTotal: number,
  newAmount: number,
  dailyLimit: number
): boolean {
  return (dailyTotal + newAmount) <= dailyLimit;
}

// Calculate transaction fee
export function calculateTransactionFee(
  amount: number,
  feePercentage = 0.5,
  minimumFee = 10,
  maximumFee = 500
): number {
  const fee = Math.max(minimumFee, Math.min(amount * (feePercentage / 100), maximumFee));
  return Math.round(fee * 100) / 100;
}

// Create transaction object
export function createTransaction(
  userId: string,
  type: Transaction['type'],
  amount: number,
  description: string,
  method: Transaction['method'] = 'wallet',
  recipientId?: string,
  recipientName?: string,
  recipientPhone?: string
): Transaction {
  return {
    id: `TXN-${Date.now()}`,
    userId,
    type,
    amount,
    currency: 'MWK',
    status: 'pending',
    method,
    description,
    recipientId,
    recipientName,
    recipientPhone,
    referenceNumber: generateReferenceNumber(type.toUpperCase().slice(0, 3)),
    createdAt: new Date(),
    retryCount: 0,
    maxRetries: 3,
  };
}

// Process wallet transfer transaction
export async function processWalletTransfer(
  senderBalance: number,
  amount: number,
  senderDailyTotal: number,
  dailyLimit: number
): Promise<TransactionResult> {
  // Validate amount
  if (!validateAmount(amount, 0, 1000000)) {
    return {
      success: false,
      message: 'Invalid transfer amount',
      error: 'Amount must be between MWK 0 and MWK 1,000,000',
    };
  }

  // Check balance
  if (senderBalance < amount) {
    return {
      success: false,
      message: 'Insufficient balance',
      error: `You need MWK ${(amount - senderBalance).toFixed(2)} more to complete this transfer`,
    };
  }

  // Calculate fee
  const fee = calculateTransactionFee(amount);
  const totalAmount = amount + fee;

  if (senderBalance < totalAmount) {
    return {
      success: false,
      message: 'Insufficient balance including fees',
      error: `Total required: MWK ${totalAmount.toFixed(2)}`,
    };
  }

  // Check daily limit
  if (!checkDailyLimit(senderDailyTotal, totalAmount, dailyLimit)) {
    return {
      success: false,
      message: 'Daily transaction limit exceeded',
      error: `Your daily limit is MWK ${dailyLimit.toLocaleString()}. Already used: MWK ${senderDailyTotal.toLocaleString()}`,
    };
  }

  return {
    success: true,
    message: `Transfer of MWK ${amount.toFixed(2)} successful (Fee: MWK ${fee.toFixed(2)})`,
  };
}

// Process loan repayment transaction
export async function processLoanRepayment(
  walletBalance: number,
  repaymentAmount: number,
  loanBalance: number
): Promise<TransactionResult> {
  if (!validateAmount(repaymentAmount, 0, 1000000)) {
    return {
      success: false,
      message: 'Invalid repayment amount',
      error: 'Amount must be between MWK 0 and MWK 1,000,000',
    };
  }

  if (walletBalance < repaymentAmount) {
    return {
      success: false,
      message: 'Insufficient balance for repayment',
      error: `You need MWK ${(repaymentAmount - walletBalance).toFixed(2)} more`,
    };
  }

  if (repaymentAmount > loanBalance) {
    return {
      success: false,
      message: 'Cannot pay more than loan balance',
      error: `Loan balance: MWK ${loanBalance.toFixed(2)}`,
    };
  }

  return {
    success: true,
    message: `Repayment of MWK ${repaymentAmount.toFixed(2)} processed successfully`,
  };
}

// Process deposit transaction
export async function processDeposit(
  amount: number,
  maxDepositAmount = 5000000
): Promise<TransactionResult> {
  if (!validateAmount(amount, 0, maxDepositAmount)) {
    return {
      success: false,
      message: 'Invalid deposit amount',
      error: `Amount must be between MWK 0 and MWK ${maxDepositAmount.toLocaleString()}`,
    };
  }

  const fee = calculateTransactionFee(amount, 1); // 1% fee for deposits
  const netAmount = amount - fee;

  return {
    success: true,
    message: `Deposit of MWK ${amount.toFixed(2)} received. Fee: MWK ${fee.toFixed(2)}, Net: MWK ${netAmount.toFixed(2)}`,
  };
}

// Process withdrawal transaction
export async function processWithdrawal(
  walletBalance: number,
  amount: number,
  dailyWithdrawalTotal: number,
  dailyWithdrawalLimit = 500000
): Promise<TransactionResult> {
  if (!validateAmount(amount, 0, 1000000)) {
    return {
      success: false,
      message: 'Invalid withdrawal amount',
      error: 'Amount must be between MWK 0 and MWK 1,000,000',
    };
  }

  const fee = calculateTransactionFee(amount, 0.75); // 0.75% fee for withdrawals
  const totalAmount = amount + fee;

  if (walletBalance < totalAmount) {
    return {
      success: false,
      message: 'Insufficient balance',
      error: `You need MWK ${(totalAmount - walletBalance).toFixed(2)} more`,
    };
  }

  if (!checkDailyLimit(dailyWithdrawalTotal, totalAmount, dailyWithdrawalLimit)) {
    return {
      success: false,
      message: 'Daily withdrawal limit exceeded',
      error: `Limit: MWK ${dailyWithdrawalLimit.toLocaleString()}. Already withdrawn: MWK ${dailyWithdrawalTotal.toLocaleString()}`,
    };
  }

  return {
    success: true,
    message: `Withdrawal of MWK ${amount.toFixed(2)} approved. Fee: MWK ${fee.toFixed(2)}`,
  };
}

// Calculate monthly spending and income
export function calculateMonthlyMetrics(transactions: Transaction[]): {
  monthlyIncome: number;
  monthlySpending: number;
  monthlyRepayments: number;
} {
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0);

  let income = 0;
  let spending = 0;
  let repayments = 0;

  transactions.forEach((txn) => {
    if (txn.status !== 'completed') return;
    if (txn.createdAt < monthStart || txn.createdAt > monthEnd) return;

    switch (txn.type) {
      case 'deposit':
      case 'loan_disbursement':
      case 'savings_credit':
        income += txn.amount;
        break;
      case 'transfer':
      case 'withdrawal':
      case 'savings_debit':
        spending += txn.amount;
        break;
      case 'repayment':
        repayments += txn.amount;
        break;
    }
  });

  return { monthlyIncome, monthlySpending: spending, monthlyRepayments: repayments };
}

// Get transaction summary
export function getTransactionSummary(transactions: Transaction[]) {
  const total = transactions.length;
  const completed = transactions.filter((t) => t.status === 'completed').length;
  const pending = transactions.filter((t) => t.status === 'pending').length;
  const failed = transactions.filter((t) => t.status === 'failed').length;
  const totalAmount = transactions
    .filter((t) => t.status === 'completed')
    .reduce((sum, t) => sum + t.amount, 0);

  return {
    total,
    completed,
    pending,
    failed,
    totalAmount,
    successRate: ((completed / total) * 100).toFixed(2),
  };
}
