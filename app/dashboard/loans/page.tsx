'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { db } from '@/lib/firebase';
import { collection, query, getDocs, doc, setDoc, Timestamp, where } from 'firebase/firestore';
import { AlertCircle, Check, DollarSign, Calendar, BarChart3 } from 'lucide-react';
import { toast } from 'sonner';

interface LoanProduct {
  id: string;
  name: string;
  description: string;
  minAmount: number;
  maxAmount: number;
  interestRate: number;
  repaymentPeriod: number; // in months
  requirements: string[];
  minTrustScore: number;
}

interface UserLoan {
  id: string;
  productId: string;
  amount: number;
  status: 'applied' | 'approved' | 'rejected' | 'active' | 'completed' | 'defaulted';
  createdAt: Date;
  approvedAt?: Date;
  maturityDate?: Date;
}

export default function LoansPage() {
  const { user } = useAuth();
  const [products, setProducts] = useState<LoanProduct[]>([]);
  const [userLoans, setUserLoans] = useState<UserLoan[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedProduct, setSelectedProduct] = useState<LoanProduct | null>(null);
  const [loanAmount, setLoanAmount] = useState('');
  const [applying, setApplying] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      if (!user) return;

      try {
        // Fetch loan products
        const productsSnap = await getDocs(collection(db, 'loan_products'));
        const productsList: LoanProduct[] = [];
        productsSnap.forEach((doc) => {
          productsList.push({
            id: doc.id,
            ...doc.data(),
          } as LoanProduct);
        });
        setProducts(productsList);

        // Fetch user loans
        const loansQuery = query(
          collection(db, 'loans'),
          where('userId', '==', user.uid)
        );
        const loansSnap = await getDocs(loansQuery);
        const loansList: UserLoan[] = [];
        loansSnap.forEach((doc) => {
          const data = doc.data();
          loansList.push({
            id: doc.id,
            productId: data.productId,
            amount: data.amount,
            status: data.status,
            createdAt: data.createdAt?.toDate() || new Date(),
            approvedAt: data.approvedAt?.toDate(),
            maturityDate: data.maturityDate?.toDate(),
          });
        });
        setUserLoans(loansList);
      } catch (error) {
        console.error('Error fetching loans data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user]);

  const handleApplyForLoan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !selectedProduct || !loanAmount) {
      toast.error('Please fill in all fields');
      return;
    }

    const amount = parseFloat(loanAmount);
    if (amount < selectedProduct.minAmount || amount > selectedProduct.maxAmount) {
      toast.error(
        `Loan amount must be between MWK ${selectedProduct.minAmount} and MWK ${selectedProduct.maxAmount}`
      );
      return;
    }

    setApplying(true);
    try {
      const loanData = {
        userId: user.uid,
        productId: selectedProduct.id,
        amount,
        status: 'applied',
        createdAt: Timestamp.now(),
        interestRate: selectedProduct.interestRate,
        repaymentPeriod: selectedProduct.repaymentPeriod,
      };

      await setDoc(doc(collection(db, 'loans')), loanData);

      toast.success('Loan application submitted!');
      setLoanAmount('');
      setSelectedProduct(null);

      // Refresh loans
      const loansQuery = query(
        collection(db, 'loans'),
        where('userId', '==', user.uid)
      );
      const loansSnap = await getDocs(loansQuery);
      const loansList: UserLoan[] = [];
      loansSnap.forEach((doc) => {
        const data = doc.data();
        loansList.push({
          id: doc.id,
          productId: data.productId,
          amount: data.amount,
          status: data.status,
          createdAt: data.createdAt?.toDate() || new Date(),
          approvedAt: data.approvedAt?.toDate(),
          maturityDate: data.maturityDate?.toDate(),
        });
      });
      setUserLoans(loansList);
    } catch (error) {
      console.error('Error applying for loan:', error);
      toast.error('Failed to apply for loan');
    } finally {
      setApplying(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Loans</h1>
        <p className="text-muted-foreground mt-1">Browse and apply for loans</p>
      </div>

      {/* User Loans */}
      {userLoans.length > 0 && (
        <div className="card">
          <h3 className="card-title mb-4">Your Loans</h3>
          <div className="space-y-4">
            {userLoans.map((loan) => {
              const product = products.find((p) => p.id === loan.productId);
              return (
                <div
                  key={loan.id}
                  className="flex items-center justify-between p-4 border border-border rounded-lg"
                >
                  <div className="flex-1">
                    <p className="font-medium">{product?.name || 'Loan'}</p>
                    <p className="text-sm text-muted-foreground">
                      Amount: MWK {loan.amount.toLocaleString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <span
                      className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${
                        loan.status === 'approved'
                          ? 'bg-green-100 text-green-800'
                          : loan.status === 'active'
                          ? 'bg-blue-100 text-blue-800'
                          : loan.status === 'rejected'
                          ? 'bg-red-100 text-red-800'
                          : 'bg-yellow-100 text-yellow-800'
                      }`}
                    >
                      {loan.status}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Loan Application Form */}
      {selectedProduct && (
        <div className="card">
          <h3 className="card-title mb-4">Apply for {selectedProduct.name}</h3>
          <form onSubmit={handleApplyForLoan} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Loan Amount (MWK)</label>
              <div className="flex gap-2">
                <input
                  type="number"
                  value={loanAmount}
                  onChange={(e) => setLoanAmount(e.target.value)}
                  placeholder={`${selectedProduct.minAmount} - ${selectedProduct.maxAmount}`}
                  className="input flex-1"
                  min={selectedProduct.minAmount}
                  max={selectedProduct.maxAmount}
                  required
                />
                <button
                  type="button"
                  onClick={() => setLoanAmount(selectedProduct.maxAmount.toString())}
                  className="button-outline px-4"
                >
                  Max
                </button>
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Range: MWK {selectedProduct.minAmount.toLocaleString()} - MWK{' '}
                {selectedProduct.maxAmount.toLocaleString()}
              </p>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 space-y-2">
              <p className="text-sm font-medium">Loan Summary</p>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-muted-foreground">Interest Rate</p>
                  <p className="font-medium">{selectedProduct.interestRate}% p.a.</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Repayment Period</p>
                  <p className="font-medium">{selectedProduct.repaymentPeriod} months</p>
                </div>
                {loanAmount && (
                  <>
                    <div>
                      <p className="text-muted-foreground">Monthly Payment</p>
                      <p className="font-medium">
                        MWK{' '}
                        {(
                          parseFloat(loanAmount) /
                          selectedProduct.repaymentPeriod
                        ).toLocaleString('en-US', {
                          maximumFractionDigits: 0,
                        })}
                      </p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Total Interest</p>
                      <p className="font-medium">
                        MWK{' '}
                        {(
                          (parseFloat(loanAmount) *
                            selectedProduct.interestRate *
                            selectedProduct.repaymentPeriod) /
                          1200
                        ).toLocaleString('en-US', {
                          maximumFractionDigits: 0,
                        })}
                      </p>
                    </div>
                  </>
                )}
              </div>
            </div>

            <div className="flex gap-2">
              <button
                type="submit"
                disabled={applying}
                className="button-primary flex-1"
              >
                {applying ? 'Submitting...' : 'Apply for Loan'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setSelectedProduct(null);
                  setLoanAmount('');
                }}
                className="button-outline flex-1"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Available Loan Products */}
      <div>
        <h3 className="text-xl font-bold mb-4">Available Loan Products</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map((product) => (
            <div key={product.id} className="card hover:shadow-lg transition-shadow">
              <div className="mb-4">
                <h4 className="font-bold text-lg mb-1">{product.name}</h4>
                <p className="text-sm text-muted-foreground">{product.description}</p>
              </div>

              <div className="space-y-3 mb-6 pb-6 border-b border-border">
                <div className="flex items-center gap-2">
                  <DollarSign className="w-4 h-4 text-primary" />
                  <span className="text-sm">
                    MWK {product.minAmount.toLocaleString()} - MWK{' '}
                    {product.maxAmount.toLocaleString()}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <BarChart3 className="w-4 h-4 text-secondary" />
                  <span className="text-sm">{product.interestRate}% interest rate</span>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-accent" />
                  <span className="text-sm">{product.repaymentPeriod} months</span>
                </div>
              </div>

              <div className="mb-6">
                <p className="text-xs font-medium mb-2 text-muted-foreground">
                  Requirements:
                </p>
                <ul className="space-y-1">
                  {product.requirements.map((req, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-xs">
                      <Check className="w-3 h-3 text-green-600 mt-0.5 flex-shrink-0" />
                      <span>{req}</span>
                    </li>
                  ))}
                  <li className="flex items-start gap-2 text-xs">
                    {product.minTrustScore > 0 && (
                      <>
                        <AlertCircle className="w-3 h-3 text-blue-600 mt-0.5 flex-shrink-0" />
                        <span>Min Trust Score: {product.minTrustScore}</span>
                      </>
                    )}
                  </li>
                </ul>
              </div>

              <button
                onClick={() => setSelectedProduct(product)}
                className="button-primary w-full"
              >
                Apply Now
              </button>
            </div>
          ))}
        </div>

        {products.length === 0 && (
          <div className="card text-center py-12">
            <p className="text-muted-foreground">No loan products available</p>
          </div>
        )}
      </div>
    </div>
  );
}
