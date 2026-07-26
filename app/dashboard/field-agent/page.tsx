'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { useRouter } from 'next/navigation';
import { db } from '@/lib/firebase';
import {
  collection,
  query,
  where,
  getDocs,
  doc,
  updateDoc,
  Timestamp,
} from 'firebase/firestore';
import {
  Users,
  MapPin,
  DollarSign,
  CheckCircle,
  Clock,
  AlertCircle,
  Search,
  BarChart3,
} from 'lucide-react';
import { toast } from 'sonner';

interface AssignedCustomer {
  id: string;
  fullName: string;
  email: string;
  phone?: string;
  dipoId?: string;
  location?: string;
  status: 'active' | 'inactive' | 'pending';
  trustScore?: number;
  lastVisit?: Date;
  collections?: number;
  collections_amount?: number;
}

export default function FieldAgentPage() {
  const { userProfile, user } = useAuth();
  const router = useRouter();
  const [customers, setCustomers] = useState<AssignedCustomer[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [selectedCustomer, setSelectedCustomer] = useState<AssignedCustomer | null>(null);
  const [collectionAmount, setCollectionAmount] = useState('');
  const [collecting, setCollecting] = useState(false);
  const [stats, setStats] = useState({
    totalCustomers: 0,
    activeCustomers: 0,
    totalCollections: 0,
    collectionsToday: 0,
  });

  const fieldAgentRoles = ['field_agent'];

  useEffect(() => {
    if (!userProfile || !fieldAgentRoles.includes(userProfile.role)) {
      router.push('/dashboard');
      return;
    }
    loadAssignedCustomers();
  }, [userProfile, router]);

  const loadAssignedCustomers = async () => {
    if (!user) return;
    setLoading(true);
    try {
      // Get assigned customers for this field agent
      const customersQuery = query(
        collection(db, 'users'),
        where('assignedFieldAgent', '==', user.uid)
      );

      const snapshot = await getDocs(customersQuery);
      const customersList: AssignedCustomer[] = [];

      snapshot.forEach((doc) => {
        const data = doc.data();
        customersList.push({
          id: doc.id,
          fullName: data.fullName,
          email: data.email,
          phone: data.phone,
          dipoId: data.dipoId,
          location: data.location,
          status: data.status || 'active',
          trustScore: data.trustScore,
          lastVisit: data.lastVisit?.toDate(),
          collections: data.collections || 0,
          collections_amount: data.collections_amount || 0,
        });
      });

      setCustomers(customersList);

      // Calculate stats
      setStats({
        totalCustomers: customersList.length,
        activeCustomers: customersList.filter((c) => c.status === 'active').length,
        totalCollections: customersList.reduce((sum, c) => sum + (c.collections || 0), 0),
        collectionsToday: 0, // Will be set based on today's transactions
      });
    } catch (error) {
      console.error('Error loading assigned customers:', error);
      toast.error('Failed to load customers');
    } finally {
      setLoading(false);
    }
  };

  const handleRecordCollection = async () => {
    if (!selectedCustomer || !collectionAmount || !user) {
      toast.error('Please select customer and enter amount');
      return;
    }

    const amount = parseFloat(collectionAmount);
    if (amount <= 0) {
      toast.error('Amount must be greater than 0');
      return;
    }

    setCollecting(true);
    try {
      // Create collection transaction
      await updateDoc(doc(db, 'users', selectedCustomer.id), {
        collections: (selectedCustomer.collections || 0) + 1,
        collections_amount: (selectedCustomer.collections_amount || 0) + amount,
        lastVisit: Timestamp.now(),
        updatedAt: Timestamp.now(),
      });

      toast.success(`Collection of MWK ${amount.toFixed(2)} recorded successfully!`);
      setCollectionAmount('');
      setSelectedCustomer(null);
      loadAssignedCustomers();
    } catch (error) {
      console.error('Error recording collection:', error);
      toast.error('Failed to record collection');
    } finally {
      setCollecting(false);
    }
  };

  const filteredCustomers = customers.filter((c) => {
    const matchesSearch =
      c.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.phone?.includes(searchTerm) ||
      c.dipoId?.includes(searchTerm);
    const matchesStatus = filterStatus === 'all' || c.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin inline-block w-8 h-8 border-4 border-gray-300 border-t-blue-600 rounded-full"></div>
          <p className="mt-4 text-muted-foreground">Loading customers...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Field Agent Dashboard</h1>
        <p className="text-muted-foreground mt-1">Manage customer collections and visits</p>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg border p-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-muted-foreground">Total Customers</span>
            <Users className="w-5 h-5 text-blue-600" />
          </div>
          <p className="text-3xl font-bold">{stats.totalCustomers}</p>
        </div>
        <div className="bg-white rounded-lg border p-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-muted-foreground">Active</span>
            <CheckCircle className="w-5 h-5 text-green-600" />
          </div>
          <p className="text-3xl font-bold">{stats.activeCustomers}</p>
        </div>
        <div className="bg-white rounded-lg border p-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-muted-foreground">Collections</span>
            <DollarSign className="w-5 h-5 text-purple-600" />
          </div>
          <p className="text-3xl font-bold">{stats.totalCollections}</p>
        </div>
        <div className="bg-white rounded-lg border p-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-muted-foreground">Today&apos;s Collections</span>
            <BarChart3 className="w-5 h-5 text-orange-600" />
          </div>
          <p className="text-3xl font-bold">{stats.collectionsToday}</p>
        </div>
      </div>

      {/* Search and Filter */}
      <div className="bg-white rounded-lg border p-4 space-y-4">
        <div className="flex items-center gap-2 mb-4">
          <Search className="w-5 h-5" />
          <h3 className="font-semibold">Search Customers</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <input
              type="text"
              placeholder="Search by name, phone, or DIPO ID"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="pending">Pending</option>
            </select>
          </div>
        </div>
      </div>

      {/* Customers Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Customers List */}
        <div className="lg:col-span-1 space-y-3">
          <h2 className="font-semibold text-lg">Assigned Customers ({filteredCustomers.length})</h2>
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {filteredCustomers.map((customer) => (
              <button
                key={customer.id}
                onClick={() => setSelectedCustomer(customer)}
                className={`w-full text-left p-4 rounded-lg border-2 transition-all ${
                  selectedCustomer?.id === customer.id
                    ? 'border-blue-600 bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-semibold text-sm">{customer.fullName}</h3>
                  <span
                    className={`px-2 py-1 rounded text-xs font-medium ${
                      customer.status === 'active'
                        ? 'bg-green-100 text-green-700'
                        : customer.status === 'inactive'
                        ? 'bg-gray-100 text-gray-700'
                        : 'bg-yellow-100 text-yellow-700'
                    }`}
                  >
                    {customer.status}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground">{customer.dipoId}</p>
                <p className="text-xs text-muted-foreground mt-1">
                  {customer.collections} collections
                </p>
              </button>
            ))}
          </div>
        </div>

        {/* Customer Details & Collection Form */}
        <div className="lg:col-span-2 space-y-6">
          {selectedCustomer ? (
            <>
              {/* Customer Info */}
              <div className="bg-white rounded-lg border p-6 space-y-4">
                <h3 className="font-semibold text-lg">Customer Information</h3>
                <div className="grid gap-4">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Name</p>
                    <p className="text-base font-semibold">{selectedCustomer.fullName}</p>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">DIPO ID</p>
                      <p className="text-sm font-mono">{selectedCustomer.dipoId}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Trust Score</p>
                      <p className="text-sm font-semibold">{selectedCustomer.trustScore || 'N/A'}</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Phone</p>
                      <p className="text-sm">{selectedCustomer.phone || 'Not provided'}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Last Visit</p>
                      <p className="text-sm">
                        {selectedCustomer.lastVisit
                          ? new Date(selectedCustomer.lastVisit).toLocaleDateString()
                          : 'Never'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Collection Stats */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-white rounded-lg border p-4">
                  <p className="text-sm font-medium text-muted-foreground mb-2">Total Collections</p>
                  <p className="text-2xl font-bold">{selectedCustomer.collections}</p>
                </div>
                <div className="bg-white rounded-lg border p-4">
                  <p className="text-sm font-medium text-muted-foreground mb-2">Amount Collected</p>
                  <p className="text-2xl font-bold">MWK {(selectedCustomer.collections_amount || 0).toLocaleString()}</p>
                </div>
              </div>

              {/* Collection Form */}
              <div className="bg-white rounded-lg border p-6 space-y-4">
                <h3 className="font-semibold text-lg">Record Collection</h3>
                <div>
                  <label className="block text-sm font-medium mb-2">Amount (MWK)</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={collectionAmount}
                    onChange={(e) => setCollectionAmount(e.target.value)}
                    placeholder="Enter collection amount"
                    className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <button
                  onClick={handleRecordCollection}
                  disabled={collecting}
                  className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 transition flex items-center justify-center gap-2"
                >
                  <CheckCircle className="w-4 h-4" />
                  {collecting ? 'Recording...' : 'Record Collection'}
                </button>
              </div>
            </>
          ) : (
            <div className="bg-gray-50 rounded-lg border-2 border-dashed p-12 text-center">
              <Users className="w-12 h-12 text-gray-400 mx-auto mb-3" />
              <p className="text-lg font-medium text-gray-800">Select a customer</p>
              <p className="text-sm text-gray-600 mt-1">Choose from your assigned customers on the left</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
