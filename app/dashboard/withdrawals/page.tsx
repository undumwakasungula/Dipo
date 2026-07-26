'use client';

import { useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { requestWithdrawal } from '@/lib/withdrawal-methods';
import { toast } from 'sonner';
import { ArrowUp, CreditCard } from 'lucide-react';

export default function WithdrawalsPage() {
  const { userProfile } = useAuth();
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    amount: 0,
    method: 'airtel' as const,
    phone: userProfile?.phone || '',
    bankAccount: '',
    bankName: '',
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userProfile?.id) return;

    if (formData.amount < 1000) {
      toast.error('Minimum withdrawal is MWK 1,000');
      return;
    }

    if (formData.amount > (userProfile?.walletBalance || 0)) {
      toast.error('Insufficient balance');
      return;
    }

    setLoading(true);
    try {
      await requestWithdrawal({
        userId: userProfile.id,
        amount: formData.amount,
        method: formData.method,
        phone: formData.method !== 'bank' ? formData.phone : undefined,
        bankAccount: formData.method === 'bank' ? formData.bankAccount : undefined,
        bankName: formData.method === 'bank' ? formData.bankName : undefined,
        status: 'pending',
      });

      toast.success('Withdrawal request submitted');
      setShowForm(false);
      setFormData({ amount: 0, method: 'airtel', phone: userProfile.phone || '', bankAccount: '', bankName: '' });
    } catch (error: any) {
      toast.error(error.message || 'Failed to request withdrawal');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Withdraw Funds</h1>
          <p className="text-muted-foreground">Transfer money from your wallet</p>
        </div>
        <button onClick={() => setShowForm(!showForm)} className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">
          <ArrowUp className="w-4 h-4" />
          New Withdrawal
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white rounded-lg border border-gray-200 p-6 space-y-4">
          <h2 className="text-lg font-semibold">Request Withdrawal</h2>

          <div>
            <label className="block text-sm font-medium mb-1">Available Balance</label>
            <p className="text-2xl font-bold text-green-600">MWK {(userProfile?.walletBalance || 0).toLocaleString()}</p>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Withdrawal Method *</label>
            <select value={formData.method} onChange={(e) => setFormData({...formData, method: e.target.value as any})} className="input w-full" required>
              <option value="airtel">Airtel Money</option>
              <option value="tnm">TNM Mpamba</option>
              <option value="bank">Bank Transfer</option>
              <option value="cash">Cash Pickup</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Amount (MWK) *</label>
            <input type="number" value={formData.amount} onChange={(e) => setFormData({...formData, amount: parseInt(e.target.value)})} className="input w-full" min="1000" required />
          </div>

          {formData.method !== 'bank' && (
            <div>
              <label className="block text-sm font-medium mb-1">Phone Number *</label>
              <input type="tel" value={formData.phone} onChange={(e) => setFormData({...formData, phone: e.target.value})} className="input w-full" required />
            </div>
          )}

          {formData.method === 'bank' && (
            <>
              <div>
                <label className="block text-sm font-medium mb-1">Bank Name *</label>
                <input type="text" value={formData.bankName} onChange={(e) => setFormData({...formData, bankName: e.target.value})} className="input w-full" required />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Account Number *</label>
                <input type="text" value={formData.bankAccount} onChange={(e) => setFormData({...formData, bankAccount: e.target.value})} className="input w-full" required />
              </div>
            </>
          )}

          <div className="bg-yellow-50 border border-yellow-200 rounded p-3 text-sm">
            <p className="text-yellow-800">Processing time: 1-2 business days. A fee may apply depending on the withdrawal method.</p>
          </div>

          <div className="flex gap-2">
            <button type="submit" disabled={loading} className="flex-1 button-primary">{loading ? 'Processing...' : 'Request Withdrawal'}</button>
            <button type="button" onClick={() => setShowForm(false)} className="flex-1 button-secondary">Cancel</button>
          </div>
        </form>
      )}

      <div className="bg-white rounded-lg border border-gray-200 p-8 text-center">
        <CreditCard className="w-12 h-12 text-gray-300 mx-auto mb-4" />
        <p className="text-muted-foreground">No withdrawal requests yet</p>
      </div>
    </div>
  );
}
