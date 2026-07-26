'use client';

import { useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { mockPaymentMethods, initiatePayment } from '@/lib/payment-methods';
import { toast } from 'sonner';
import { ArrowDown, Smartphone } from 'lucide-react';

export default function DepositPage() {
  const { userProfile } = useAuth();
  const [step, setStep] = useState<'method' | 'amount' | 'confirm' | 'success'>('method');
  const [selectedMethod, setSelectedMethod] = useState<string | null>(null);
  const [amount, setAmount] = useState(100000);
  const [phone, setPhone] = useState(userProfile?.phone || '');
  const [loading, setLoading] = useState(false);
  const [transactionId, setTransactionId] = useState('');

  const handleMethodSelect = (methodId: string) => {
    setSelectedMethod(methodId);
    setStep('amount');
  };

  const handleAmountSubmit = () => {
    if (amount < 1000) {
      toast.error('Minimum amount is MWK 1,000');
      return;
    }
    setStep('confirm');
  };

  const handleConfirmPayment = async () => {
    setLoading(true);
    try {
      const method = mockPaymentMethods.find(m => m.id === selectedMethod);
      if (!method) throw new Error('Payment method not found');

      const result = await initiatePayment(method, amount, phone);
      setTransactionId(result.transactionId);
      setStep('success');
      toast.success('Payment initiated successfully');
    } catch (error: any) {
      toast.error(error.message || 'Payment failed');
    } finally {
      setLoading(false);
    }
  };

  const method = mockPaymentMethods.find(m => m.id === selectedMethod);

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Deposit Funds</h1>
        <p className="text-muted-foreground">Add money to your wallet</p>
      </div>

      {step === 'method' && (
        <div className="space-y-4">
          <h2 className="text-lg font-semibold">Select Payment Method</h2>
          <div className="grid gap-3">
            {mockPaymentMethods.filter(m => m.isActive).map(method => (
              <button
                key={method.id}
                onClick={() => handleMethodSelect(method.id)}
                className="border border-gray-200 rounded-lg p-4 text-left hover:bg-blue-50 hover:border-blue-300 transition flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  <Smartphone className="w-5 h-5 text-blue-600" />
                  <div>
                    <p className="font-medium">{method.name}</p>
                    <p className="text-sm text-muted-foreground">Fee: {method.processingFee}%</p>
                  </div>
                </div>
                <div className="text-blue-600">→</div>
              </button>
            ))}
          </div>
        </div>
      )}

      {step === 'amount' && (
        <div className="space-y-4">
          <button onClick={() => setStep('method')} className="text-blue-600 text-sm hover:underline">← Back</button>
          <h2 className="text-lg font-semibold">Enter Amount</h2>
          
          <div>
            <label className="block text-sm font-medium mb-2">Amount (MWK)</label>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(parseInt(e.target.value))}
              className="input w-full text-lg"
              min="1000"
            />
            <p className="text-xs text-muted-foreground mt-2">Minimum: MWK 1,000</p>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Mobile Number</label>
            <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className="input w-full" />
          </div>

          <div className="bg-blue-50 rounded p-4">
            <p className="text-sm text-muted-foreground mb-2">Amount Breakdown</p>
            <div className="space-y-1 text-sm">
              <div className="flex justify-between"><span>Deposit Amount:</span><span className="font-medium">MWK {amount.toLocaleString()}</span></div>
              {method && <div className="flex justify-between"><span>Processing Fee ({method.processingFee}%):</span><span className="font-medium text-red-600">MWK {Math.round(amount * method.processingFee / 100).toLocaleString()}</span></div>}
              <div className="flex justify-between border-t pt-1 font-semibold"><span>Total:</span><span>MWK {Math.round(amount * (1 + (method?.processingFee || 0) / 100)).toLocaleString()}</span></div>
            </div>
          </div>

          <button onClick={handleAmountSubmit} className="w-full button-primary">Proceed to Payment</button>
        </div>
      )}

      {step === 'confirm' && (
        <div className="space-y-4">
          <button onClick={() => setStep('amount')} className="text-blue-600 text-sm hover:underline">← Back</button>
          <h2 className="text-lg font-semibold">Confirm Payment</h2>

          <div className="bg-white border border-gray-200 rounded-lg p-6 space-y-4">
            <div className="space-y-3 pb-4 border-b">
              <div className="flex justify-between"><span className="text-muted-foreground">Payment Method</span><span className="font-medium">{method?.name}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Amount</span><span className="font-medium">MWK {amount.toLocaleString()}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Phone Number</span><span className="font-medium">{phone}</span></div>
            </div>

            <p className="text-xs text-muted-foreground">By confirming, you authorize this transaction on your {method?.name} account.</p>

            <button onClick={handleConfirmPayment} disabled={loading} className="w-full button-primary">
              {loading ? 'Processing...' : 'Confirm Payment'}
            </button>
          </div>
        </div>
      )}

      {step === 'success' && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-8 text-center space-y-4">
          <div className="w-12 h-12 bg-green-100 rounded-full mx-auto flex items-center justify-center">
            <ArrowDown className="w-6 h-6 text-green-600" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-green-900">Payment Successful</h2>
            <p className="text-sm text-green-700 mt-2">Transaction ID: {transactionId}</p>
          </div>
          <p className="text-sm text-muted-foreground">Your funds have been added to your wallet</p>
          <button onClick={() => { setStep('method'); setAmount(100000); }} className="w-full button-secondary">
            Deposit More Funds
          </button>
        </div>
      )}
    </div>
  );
}
