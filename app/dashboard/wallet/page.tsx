'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { db } from '@/lib/firebase';
import { doc, getDoc, collection, query, where, getDocs, setDoc, updateDoc, Timestamp } from 'firebase/firestore';
import { Send, Plus, Eye, EyeOff } from 'lucide-react';
import { toast } from 'sonner';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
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
        <p className="dipo-section-label mb-1">DIPO Wallet</p>
        <h1 className="text-3xl font-bold text-[var(--dipo-navy)]">Manage Your Funds</h1>
        <p className="mt-1 text-muted-foreground">Send, receive, and track all wallet transactions.</p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card variant="navy" className="lg:col-span-1">
          <div className="mb-4 flex items-center justify-between">
            <p className="text-sm font-medium uppercase tracking-widest opacity-80">Current Balance</p>
            <button
              onClick={() => setShowBalance(!showBalance)}
              className="rounded-lg p-2 transition-colors hover:bg-white/10"
            >
              {showBalance ? <Eye className="h-4 w-4 opacity-70" /> : <EyeOff className="h-4 w-4 opacity-70" />}
            </button>
          </div>
          <p className="mb-6 text-4xl font-bold">
            {showBalance ? `MWK ${balance.toLocaleString()}` : '••••••'}
          </p>
          <div className="flex gap-2">
            <Link href="/dashboard/deposit" className="button-green flex flex-1 items-center justify-center gap-2 py-2.5">
              <Plus className="h-4 w-4" /> Deposit
            </Link>
            <Link href="/dashboard/withdrawals" className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-white/20 py-2.5 text-sm font-semibold hover:bg-white/30">
              <Send className="h-4 w-4" /> Withdraw
            </Link>
          </div>
        </Card>

        <form onSubmit={handleTransfer} className="lg:col-span-2">
          <Card className="h-full">
            <CardHeader>
              <CardTitle>Send Money</CardTitle>
              <p className="text-sm text-muted-foreground">Transfer to another DIPO user by phone number.</p>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="mb-2 block text-sm font-medium">Recipient Phone</label>
                <input
                  type="tel"
                  value={recipientPhone}
                  onChange={(e) => setRecipientPhone(e.target.value)}
                  placeholder="+265 98 XXXXXXX"
                  className="dipo-input"
                  required
                />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium">Amount (MWK)</label>
                <input
                  type="number"
                  value={transferAmount}
                  onChange={(e) => setTransferAmount(e.target.value)}
                  placeholder="0.00"
                  className="dipo-input"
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
            </CardContent>
          </Card>
        </form>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between mb-0">
          <CardTitle>Transaction History</CardTitle>
          <Badge variant="navy">{transactions.length} records</Badge>
        </CardHeader>
        <CardContent className="mt-4">
          {transactions.length === 0 ? (
            <p className="py-8 text-center text-muted-foreground">No transactions yet</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-left">
                    <th className="pb-3 font-semibold text-muted-foreground">Type</th>
                    <th className="pb-3 font-semibold text-muted-foreground">Description</th>
                    <th className="pb-3 text-right font-semibold text-muted-foreground">Amount</th>
                    <th className="pb-3 text-center font-semibold text-muted-foreground">Status</th>
                    <th className="pb-3 font-semibold text-muted-foreground">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.map((tx) => (
                    <tr key={tx.id} className="border-b border-border last:border-0 hover:bg-[var(--dipo-cream-dark)]">
                      <td className="py-3 capitalize font-medium">{tx.type}</td>
                      <td className="py-3 text-muted-foreground">{tx.description}</td>
                      <td className={`py-3 text-right font-semibold ${tx.type === 'withdrawal' || tx.type === 'transfer' ? 'text-red-600' : 'text-[var(--dipo-green)]'}`}>
                        {tx.type === 'withdrawal' || tx.type === 'transfer' ? '-' : '+'}MWK {tx.amount.toLocaleString()}
                      </td>
                      <td className="py-3 text-center">
                        <Badge variant={tx.status === 'completed' ? 'green' : tx.status === 'pending' ? 'orange' : 'red'}>
                          {tx.status}
                        </Badge>
                      </td>
                      <td className="py-3 text-muted-foreground">{tx.createdAt.toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
