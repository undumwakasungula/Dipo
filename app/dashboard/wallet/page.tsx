'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { db } from '@/lib/firebase';
import { doc, getDoc, collection, query, where, getDocs, setDoc, updateDoc, Timestamp } from 'firebase/firestore';
import { Send, Plus, Eye, EyeOff, Clock, CheckCircle, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';
import { processWalletTransfer, calculateTransactionFee } from '@/lib/transaction-processor';

interface Transaction {
  id: string;
  type: 'deposit' | 'withdrawal' | 'transfer' | 'payment';
  amount: number;
  description: string;
  status: 'pending' | 'completed' | 'failed';
  createdAt: Date;
}

export default function WalletPage() {
  const { user } = useAuth();
  const [wallet, setWallet] = useState<any>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [showBalance, setShowBalance] = useState(true);
  const [loading, setLoading] = useState(true);
  const [transferAmount, setTransferAmount] = useState('');
  const [recipientPhone, setRecipientPhone] = useState('');
  const [transferring, setTransferring] = useState(false);

  useEffect(() => {
    const fetchWalletData = async () => {
      if (!user) return;

      try {
        // Fetch wallet
        const walletRef = doc(db, 'wallets', user.uid);
        const walletSnap = await getDoc(walletRef);
        if (!walletSnap.exists()) {
          // Create wallet if doesn't exist
          const newWallet = {
            balance: 0,
            currency: 'MWK',
            createdAt: new Date(),
            updatedAt: new Date(),
          };
          await setDoc(walletRef, newWallet);
          setWallet(newWallet);
        } else {
          setWallet(walletSnap.data());
        }

        // Fetch transactions
        const txQuery = query(
          collection(db, 'transactions'),
          where('userId', '==', user.uid)
        );
        const txSnap = await getDocs(txQuery);
        const txList: Transaction[] = [];
        txSnap.forEach((doc) => {
          const data = doc.data();
          txList.push({
            id: doc.id,
            type: data.type,
            amount: data.amount,
            description: data.description,
            status: data.status,
            createdAt: data.createdAt?.toDate() || new Date(),
          });
        });
        setTransactions(txList.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime()));
      } catch (error) {
        console.error('Error fetching wallet data:', error);
        toast.error('Failed to load wallet');
      } finally {
        setLoading(false);
      }
    };

    fetchWalletData();
  }, [user]);

  const handleTransfer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !transferAmount || !recipientPhone) {
      toast.error('Please fill in all fields');
      return;
    }

    setTransferring(true);
    try {
      const amount = parseFloat(transferAmount);
      const currentBalance = wallet?.balance || 0;
      const currentDailyTotal = wallet?.monthlySpending || 0;
      
      // Validate transaction
      const validation = await processWalletTransfer(
        currentBalance,
        amount,
        currentDailyTotal,
        500000 // daily limit
      );

      if (!validation.success) {
        toast.error(validation.message);
        setTransferring(false);
        return;
      }

      const fee = calculateTransactionFee(amount);
      const totalAmount = amount + fee;

      // Create transaction record - start as pending
      const txRef = doc(collection(db, 'transactions'));
      await setDoc(txRef, {
        userId: user.uid,
        type: 'transfer',
        amount,
        fee,
        totalAmount,
        description: `Transfer to ${recipientPhone}`,
        recipientPhone,
        status: 'processing',
        referenceNumber: `TXN-${Date.now()}`,
        createdAt: Timestamp.now(),
      });

      // Simulate processing delay
      setTimeout(async () => {
        try {
          // Update transaction to completed
          await updateDoc(txRef, {
            status: 'completed',
            processedAt: Timestamp.now(),
          });

          // Update wallet balance
          const newBalance = currentBalance - totalAmount;
          await updateDoc(doc(db, 'wallets', user.uid), {
            balance: Math.max(0, newBalance),
            monthlySpending: (wallet?.monthlySpending || 0) + totalAmount,
            updatedAt: Timestamp.now(),
          });

          // Refresh
          const walletRef = doc(db, 'wallets', user.uid);
          const walletSnap = await getDoc(walletRef);
          if (walletSnap.exists()) {
            setWallet(walletSnap.data());
          }

          toast.success(`Transferred MWK ${amount.toLocaleString()} (Fee: MWK ${fee.toFixed(2)}) successfully`);
          setTransferAmount('');
          setRecipientPhone('');
        } catch (error) {
          console.error('Error completing transfer:', error);
          await updateDoc(txRef, {
            status: 'failed',
            failureReason: 'Processing error',
          });
          toast.error('Transfer processing failed');
        }
      }, 2000);
    } catch (error) {
      console.error('Error initiating transfer:', error);
      toast.error('Transfer failed');
    } finally {
      setTransferring(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  const balance = wallet?.balance || 0;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Wallet</h1>
        <p className="text-muted-foreground mt-1">Manage your DIPO wallet and funds</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Wallet Balance Card */}
        <div className="lg:col-span-1 card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="card-title">Current Balance</h3>
            <button
              onClick={() => setShowBalance(!showBalance)}
              className="p-2 hover:bg-muted rounded-lg transition-colors"
            >
              {showBalance ? (
                <Eye className="w-4 h-4 text-muted-foreground" />
              ) : (
                <EyeOff className="w-4 h-4 text-muted-foreground" />
              )}
            </button>
          </div>
          <div className="mb-6">
            <p className="text-4xl font-bold">
              {showBalance ? `MWK ${balance.toLocaleString()}` : '••••••'}
            </p>
            <p className="text-sm text-muted-foreground mt-2">Available to use</p>
          </div>
          <div className="flex gap-2">
            <button className="flex-1 button-primary flex items-center justify-center gap-2">
              <Plus className="w-4 h-4" />
              Add Funds
            </button>
            <button className="flex-1 button-secondary flex items-center justify-center gap-2">
              <Send className="w-4 h-4" />
              Send
            </button>
          </div>
        </div>

        {/* Transfer Form */}
        <form onSubmit={handleTransfer} className="lg:col-span-2 card">
          <h3 className="card-title mb-6">Send Money</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Recipient Phone</label>
              <input
                type="tel"
                value={recipientPhone}
                onChange={(e) => setRecipientPhone(e.target.value)}
                placeholder="+265 98 XXXXXXX"
                className="input w-full"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Amount (MWK)</label>
              <input
                type="number"
                value={transferAmount}
                onChange={(e) => setTransferAmount(e.target.value)}
                placeholder="0.00"
                className="input w-full"
                min="1"
                required
              />
            </div>
            <button
              type="submit"
              disabled={transferring || !transferAmount || !recipientPhone}
              className="button-primary w-full"
            >
              {transferring ? 'Processing...' : 'Send Money'}
            </button>
          </div>
        </form>
      </div>

      {/* Transaction History */}
      <div className="card">
        <h3 className="card-title mb-6">Transaction History</h3>
        {transactions.length === 0 ? (
          <p className="text-center text-muted-foreground py-8">No transactions yet</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-3 px-4 font-medium text-sm">Type</th>
                  <th className="text-left py-3 px-4 font-medium text-sm">Description</th>
                  <th className="text-right py-3 px-4 font-medium text-sm">Amount</th>
                  <th className="text-center py-3 px-4 font-medium text-sm">Status</th>
                  <th className="text-left py-3 px-4 font-medium text-sm">Date</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((tx) => (
                  <tr key={tx.id} className="border-b border-border hover:bg-muted/50 transition-colors">
                    <td className="py-3 px-4 text-sm capitalize font-medium">{tx.type}</td>
                    <td className="py-3 px-4 text-sm text-muted-foreground">{tx.description}</td>
                    <td className="py-3 px-4 text-sm text-right font-medium">
                      {tx.type === 'withdrawal' || tx.type === 'transfer' ? '-' : '+'}
                      MWK {tx.amount.toLocaleString()}
                    </td>
                    <td className="py-3 px-4 text-center text-xs">
                      <span className={`px-2 py-1 rounded-full ${
                        tx.status === 'completed'
                          ? 'bg-green-100 text-green-800'
                          : tx.status === 'pending'
                          ? 'bg-yellow-100 text-yellow-800'
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {tx.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-sm text-muted-foreground">
                      {tx.createdAt.toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
