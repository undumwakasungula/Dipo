'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { db } from '@/lib/firebase';
import { collection, query, limit, getDocs } from 'firebase/firestore';
import { Search, Users, DollarSign, FileText, Target } from 'lucide-react';
import { toast } from 'sonner';
import {
  searchCustomers,
  searchTransactions,
  searchLoanApplications,
  searchSavingsGoals,
  advancedSearch,
} from '@/lib/search-utils';

interface SearchResult {
  type: 'customer' | 'transaction' | 'loan' | 'savings_goal';
  id: string;
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  data: any;
}

export default function GlobalSearchPage() {
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [selectedResult, setSelectedResult] = useState<SearchResult | null>(null);
  const [searchType, setSearchType] = useState<'all' | 'national_id' | 'dipo_id' | 'phone'>('all');
  const [advancedFilters, setAdvancedFilters] = useState({
    kycStatus: '',
    trustScoreMin: 0,
    trustScoreMax: 1000,
  });

  // Load recent searches from localStorage
  useEffect(() => {
    const recent = localStorage.getItem('recentSearches');
    if (recent) {
      setRecentSearches(JSON.parse(recent).slice(0, 5));
    }
  }, []);

  const handleSearch = async (term: string) => {
    if (!term.trim() || !user) return;

    setLoading(true);
    setSelectedResult(null);

    try {
      const allResults: SearchResult[] = [];

      // Search customers with advanced filters
      const customers = await searchCustomers(term, {
        kycStatus: advancedFilters.kycStatus || undefined,
        trustScoreMin: advancedFilters.trustScoreMin,
        trustScoreMax: advancedFilters.trustScoreMax,
      }, 10);
      allResults.push(
        ...customers.map((c) => ({
          type: 'customer' as const,
          id: c.id,
          title: c.fullName,
          subtitle: `${c.dipoId || c.email} | Trust: ${c.trustScore || 0}`,
          icon: <Users className="w-4 h-4 text-blue-600" />,
          data: c,
        }))
      );

      // Search transactions
      const transactions = await searchTransactions(user.uid, { searchTerm: term, limit: 10 });
      allResults.push(
        ...transactions.map((t) => ({
          type: 'transaction' as const,
          id: t.id,
          title: t.description,
          subtitle: `MWK ${t.amount.toLocaleString()} - ${t.status}`,
          icon: <DollarSign className="w-4 h-4 text-purple-600" />,
          data: t,
        }))
      );

      // Search loan applications
      const loans = await searchLoanApplications({ searchTerm: term, userId: user.uid, limit: 10 });
      allResults.push(
        ...loans.map((l) => ({
          type: 'loan' as const,
          id: l.id,
          title: `Loan - MWK ${l.loanAmount.toLocaleString()}`,
          subtitle: l.status,
          icon: <FileText className="w-4 h-4 text-green-600" />,
          data: l,
        }))
      );

      // Search savings goals
      const savingsGoals = await searchSavingsGoals(user.uid, { searchTerm: term, limit: 10 });
      allResults.push(
        ...savingsGoals.map((s) => ({
          type: 'savings_goal' as const,
          id: s.id,
          title: s.name,
          subtitle: `Target: MWK ${s.targetAmount.toLocaleString()}`,
          icon: <Target className="w-4 h-4 text-orange-600" />,
          data: s,
        }))
      );

      setResults(allResults);

      // Save to recent searches
      const updated = [term, ...recentSearches.filter((s) => s !== term)].slice(0, 5);
      setRecentSearches(updated);
      localStorage.setItem('recentSearches', JSON.stringify(updated));
    } catch (error) {
      console.error('Error searching:', error);
      toast.error('Search failed');
    } finally {
      setLoading(false);
    }
  };

  const handleRecentSearch = (term: string) => {
    setSearchTerm(term);
    handleSearch(term);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Global Search</h1>
        <p className="text-muted-foreground mt-1">Search customers, transactions, loans, and savings goals</p>
      </div>

      {/* Search Box */}
      <div className="bg-white rounded-lg border p-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search by name, DIPO ID, phone, or transaction details..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onKeyPress={(e) => {
              if (e.key === 'Enter') {
                handleSearch(searchTerm);
              }
            }}
            className="w-full pl-10 pr-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-lg"
          />
        </div>
        <button
          onClick={() => handleSearch(searchTerm)}
          disabled={!searchTerm.trim() || loading}
          className="mt-4 w-full px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 transition"
        >
          {loading ? 'Searching...' : 'Search'}
        </button>
      </div>

      {/* Recent Searches */}
      {!searchTerm && recentSearches.length > 0 && (
        <div className="bg-gray-50 rounded-lg border p-6 space-y-4">
          <h3 className="font-semibold">Recent Searches</h3>
          <div className="flex flex-wrap gap-2">
            {recentSearches.map((search) => (
              <button
                key={search}
                onClick={() => handleRecentSearch(search)}
                className="px-4 py-2 bg-white border rounded-full hover:border-blue-600 hover:text-blue-600 transition text-sm"
              >
                {search}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Results */}
      {searchTerm && (
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Results List */}
          <div className="lg:col-span-1">
            <h3 className="font-semibold mb-3">Results ({results.length})</h3>
            {results.length === 0 ? (
              <div className="text-center py-8">
                <Search className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                <p className="text-muted-foreground">No results found</p>
              </div>
            ) : (
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {results.map((result) => (
                  <button
                    key={`${result.type}-${result.id}`}
                    onClick={() => setSelectedResult(result)}
                    className={`w-full text-left p-3 rounded-lg border-2 transition-all ${
                      selectedResult?.id === result.id
                        ? 'border-blue-600 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="flex items-start gap-2">
                      {result.icon}
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm truncate">{result.title}</p>
                        <p className="text-xs text-muted-foreground truncate">{result.subtitle}</p>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Result Details */}
          <div className="lg:col-span-2">
            {selectedResult ? (
              <div className="bg-white rounded-lg border p-6 space-y-4">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      {selectedResult.icon}
                      <h3 className="text-xl font-semibold">{selectedResult.title}</h3>
                    </div>
                    <p className="text-sm text-muted-foreground">{selectedResult.subtitle}</p>
                  </div>
                  <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded text-xs font-medium capitalize">
                    {selectedResult.type.replace('_', ' ')}
                  </span>
                </div>

                <div className="border-t pt-4">
                  <h4 className="font-semibold mb-3">Details</h4>
                  <div className="space-y-2 text-sm">
                    {selectedResult.type === 'customer' && (
                      <>
                        <div>
                          <p className="font-medium text-muted-foreground">Email</p>
                          <p>{selectedResult.data.email}</p>
                        </div>
                        <div>
                          <p className="font-medium text-muted-foreground">Phone</p>
                          <p>{selectedResult.data.phone || 'Not provided'}</p>
                        </div>
                        <div>
                          <p className="font-medium text-muted-foreground">DIPO ID</p>
                          <p className="font-mono">{selectedResult.data.dipoId}</p>
                        </div>
                        <div>
                          <p className="font-medium text-muted-foreground">KYC Status</p>
                          <p className="capitalize">{selectedResult.data.kycStatus || 'Pending'}</p>
                        </div>
                      </>
                    )}

                    {selectedResult.type === 'transaction' && (
                      <>
                        <div>
                          <p className="font-medium text-muted-foreground">Amount</p>
                          <p className="font-semibold">MWK {selectedResult.data.amount.toLocaleString()}</p>
                        </div>
                        <div>
                          <p className="font-medium text-muted-foreground">Type</p>
                          <p className="capitalize">{selectedResult.data.type}</p>
                        </div>
                        <div>
                          <p className="font-medium text-muted-foreground">Status</p>
                          <p className="capitalize">{selectedResult.data.status}</p>
                        </div>
                        <div>
                          <p className="font-medium text-muted-foreground">Date</p>
                          <p>{new Date(selectedResult.data.createdAt).toLocaleString()}</p>
                        </div>
                      </>
                    )}

                    {selectedResult.type === 'loan' && (
                      <>
                        <div>
                          <p className="font-medium text-muted-foreground">Amount</p>
                          <p className="font-semibold">MWK {selectedResult.data.loanAmount.toLocaleString()}</p>
                        </div>
                        <div>
                          <p className="font-medium text-muted-foreground">Status</p>
                          <p className="capitalize">{selectedResult.data.status}</p>
                        </div>
                        <div>
                          <p className="font-medium text-muted-foreground">Term</p>
                          <p>{selectedResult.data.loanTerm || 'N/A'} months</p>
                        </div>
                        <div>
                          <p className="font-medium text-muted-foreground">Applied</p>
                          <p>{new Date(selectedResult.data.createdAt).toLocaleDateString()}</p>
                        </div>
                      </>
                    )}

                    {selectedResult.type === 'savings_goal' && (
                      <>
                        <div>
                          <p className="font-medium text-muted-foreground">Target Amount</p>
                          <p className="font-semibold">MWK {selectedResult.data.targetAmount.toLocaleString()}</p>
                        </div>
                        <div>
                          <p className="font-medium text-muted-foreground">Saved</p>
                          <p>MWK {selectedResult.data.savedAmount?.toLocaleString() || '0'}</p>
                        </div>
                        <div>
                          <p className="font-medium text-muted-foreground">Category</p>
                          <p className="capitalize">{selectedResult.data.category}</p>
                        </div>
                        <div>
                          <p className="font-medium text-muted-foreground">Status</p>
                          <p className="capitalize">{selectedResult.data.status}</p>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-gray-50 rounded-lg border-2 border-dashed p-12 text-center">
                <Search className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                <p className="text-lg font-medium text-gray-800">Select a result to view details</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
