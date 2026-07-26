export interface PaymentMethod {
  id: string;
  name: string;
  code: string;
  isActive: boolean;
  processingFee: number; // percentage
}

export const mockPaymentMethods: PaymentMethod[] = [
  {
    id: 'airtel',
    name: 'Airtel Money',
    code: 'AIRTEL',
    isActive: true,
    processingFee: 0.5,
  },
  {
    id: 'tnm',
    name: 'TNM Mpamba',
    code: 'TNM',
    isActive: true,
    processingFee: 0.5,
  },
  {
    id: 'bank',
    name: 'Bank Transfer',
    code: 'BANK',
    isActive: true,
    processingFee: 1.0,
  },
  {
    id: 'cash',
    name: 'Cash Deposit',
    code: 'CASH',
    isActive: true,
    processingFee: 0,
  },
];

export async function initiatePayment(
  method: PaymentMethod,
  amount: number,
  recipientPhone: string
): Promise<{ transactionId: string; status: 'pending' | 'completed' }> {
  // Simulate payment processing
  return {
    transactionId: `TXN${Date.now()}`,
    status: 'completed',
  };
}

export async function verifyPayment(transactionId: string): Promise<boolean> {
  // Simulate payment verification
  return true;
}
