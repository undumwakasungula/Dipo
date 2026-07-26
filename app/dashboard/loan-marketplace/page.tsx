'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/lib/auth-context';
import { getLoanProducts, calculateMonthlyPayment } from '@/lib/loan-products';
import { toast } from 'sonner';
import { DollarSign, Filter, ShoppingCart } from 'lucide-react';

export default function LoanMarketplacePage() {
  const { userProfile } = useAuth();
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filteredProducts, setFilteredProducts] = useState<any[]>([]);
  const [filters, setFilters] = useState({
    minRate: 0,
    maxRate: 50,
    minAmount: 0,
    maxAmount: 10000000,
  });

  useEffect(() => {
    loadProducts();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [filters, products]);

  const loadProducts = async () => {
    try {
      // Get all organizations' loan products
      const allProducts: any[] = [];
      setFilteredProducts(allProducts);
      setProducts(allProducts);
    } catch (error) {
      toast.error('Failed to load loan products');
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    const filtered = products.filter(p =>
      p.interestRate >= filters.minRate &&
      p.interestRate <= filters.maxRate &&
      p.maxAmount >= filters.minAmount &&
      p.minAmount <= filters.maxAmount &&
      p.active
    );
    setFilteredProducts(filtered);
  };

  const handleApply = (product: any) => {
    toast.success('Loan application started');
    // Navigate to loan application with product details
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Loan Marketplace</h1>
        <p className="text-muted-foreground">Explore and apply for loans from partner institutions</p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <Filter className="w-5 h-5" />
          Filters
        </h2>

        <div className="grid md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Max Interest Rate (%)</label>
            <input
              type="range"
              min="0"
              max="50"
              value={filters.maxRate}
              onChange={(e) => setFilters({...filters, maxRate: parseFloat(e.target.value)})}
              className="w-full"
            />
            <p className="text-xs text-muted-foreground mt-1">Up to {filters.maxRate}%</p>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Min Loan Amount (MWK)</label>
            <input
              type="number"
              value={filters.minAmount}
              onChange={(e) => setFilters({...filters, minAmount: parseInt(e.target.value)})}
              className="input w-full"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Max Loan Amount (MWK)</label>
            <input
              type="number"
              value={filters.maxAmount}
              onChange={(e) => setFilters({...filters, maxAmount: parseInt(e.target.value)})}
              className="input w-full"
            />
          </div>

          <div className="flex items-end">
            <button onClick={applyFilters} className="w-full button-primary">Apply Filters</button>
          </div>
        </div>
      </div>

      {/* Products Grid */}
      {loading ? (
        <div className="text-center py-12">Loading loan products...</div>
      ) : filteredProducts.length === 0 ? (
        <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
          <DollarSign className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <p className="text-muted-foreground">No loan products available matching your criteria</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-6">
          {filteredProducts.map((product) => {
            const monthlyPayment = calculateMonthlyPayment(product.maxAmount, product.interestRate, product.tenure);
            return (
              <div key={product.id} className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-lg transition">
                <h3 className="text-lg font-semibold mb-2">{product.name}</h3>
                <p className="text-sm text-muted-foreground mb-4">{product.description}</p>

                <div className="grid grid-cols-2 gap-4 mb-6 py-4 border-y">
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Interest Rate</p>
                    <p className="text-lg font-bold text-blue-600">{product.interestRate}% p.a.</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Tenure</p>
                    <p className="text-lg font-bold">{product.tenure} months</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Min Amount</p>
                    <p className="font-medium">MWK {(product.minAmount/1000000).toFixed(1)}M</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Max Amount</p>
                    <p className="font-medium">MWK {(product.maxAmount/1000000).toFixed(1)}M</p>
                  </div>
                </div>

                <div className="bg-blue-50 rounded p-3 mb-4">
                  <p className="text-xs text-muted-foreground mb-1">Est. Monthly Payment (Max)</p>
                  <p className="text-lg font-bold text-blue-600">MWK {monthlyPayment.toLocaleString('en-US', {maximumFractionDigits: 0})}</p>
                </div>

                <button
                  onClick={() => handleApply(product)}
                  className="w-full flex items-center justify-center gap-2 button-primary"
                >
                  <ShoppingCart className="w-4 h-4" />
                  Apply for Loan
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
