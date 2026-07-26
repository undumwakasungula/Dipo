import {
  collection,
  query,
  where,
  orderBy,
  limit,
  getDocs,
  Query,
  QueryConstraint,
} from 'firebase/firestore';
import { db } from './firebase';

export interface SearchFilters {
  searchTerm?: string;
  status?: string;
  type?: string;
  sortBy?: 'date' | 'amount' | 'name';
  sortOrder?: 'asc' | 'desc';
  limit?: number;
  minAmount?: number;
  maxAmount?: number;
  startDate?: Date;
  endDate?: Date;
  trustScoreMin?: number;
  trustScoreMax?: number;
  kycStatus?: string;
}

// Search customers by name, phone, National ID, DIPO ID, or email
export async function searchCustomers(
  searchTerm: string,
  filters: SearchFilters = {},
  limit_count = 20
): Promise<any[]> {
  try {
    const constraints: QueryConstraint[] = [
      where('role', '==', 'customer'),
      limit(limit_count),
    ];

    // Add KYC status filter if provided
    if (filters.kycStatus) {
      constraints.push(where('kycStatus', '==', filters.kycStatus));
    }

    // Firestore doesn't support full-text search directly, so we'll fetch and filter
    const q = query(collection(db, 'users'), ...constraints);
    const snapshot = await getDocs(q);
    const results: any[] = [];

    snapshot.forEach((doc) => {
      const data = doc.data();
      const searchLower = searchTerm.toLowerCase();

      // Search across multiple fields
      const matchesSearch =
        data.fullName?.toLowerCase().includes(searchLower) ||
        data.phone?.includes(searchTerm) ||
        data.dipoId?.toUpperCase().includes(searchTerm.toUpperCase()) ||
        data.nationalId?.toUpperCase().includes(searchTerm.toUpperCase()) ||
        data.email?.toLowerCase().includes(searchLower);

      // Apply trust score filter
      let matchesTrustScore = true;
      if (filters.trustScoreMin !== undefined && data.trustScore < filters.trustScoreMin) {
        matchesTrustScore = false;
      }
      if (filters.trustScoreMax !== undefined && data.trustScore > filters.trustScoreMax) {
        matchesTrustScore = false;
      }

      if (matchesSearch && matchesTrustScore) {
        results.push({
          id: doc.id,
          ...data,
        });
      }
    });

    // Sort results based on sortBy
    if (filters.sortBy === 'name') {
      results.sort((a, b) => {
        const comparison = (a.fullName || '').localeCompare(b.fullName || '');
        return filters.sortOrder === 'asc' ? comparison : -comparison;
      });
    }

    return results;
  } catch (error) {
    console.error('Error searching customers:', error);
    return [];
  }
}

// Search transactions with filters
export async function searchTransactions(
  userId: string,
  filters: SearchFilters = {}
): Promise<any[]> {
  try {
    const constraints: QueryConstraint[] = [
      where('userId', '==', userId),
      orderBy(filters.sortBy === 'amount' ? 'amount' : 'createdAt', filters.sortOrder === 'asc' ? 'asc' : 'desc'),
      limit(filters.limit || 50),
    ];

    if (filters.type) {
      constraints.push(where('type', '==', filters.type));
    }

    if (filters.status) {
      constraints.push(where('status', '==', filters.status));
    }

    const q = query(collection(db, 'transactions'), ...constraints);
    const snapshot = await getDocs(q);
    const results: any[] = [];

    snapshot.forEach((doc) => {
      const data = doc.data();

      // Apply search term filter if provided
      if (
        filters.searchTerm &&
        !data.description?.toLowerCase().includes(filters.searchTerm.toLowerCase())
      ) {
        return;
      }

      results.push({
        id: doc.id,
        ...data,
        createdAt: data.createdAt?.toDate?.(),
      });
    });

    return results;
  } catch (error) {
    console.error('Error searching transactions:', error);
    return [];
  }
}

// Search loan applications
export async function searchLoanApplications(
  filters: SearchFilters & { userId?: string } = {}
): Promise<any[]> {
  try {
    const constraints: QueryConstraint[] = [
      orderBy('createdAt', filters.sortOrder === 'asc' ? 'asc' : 'desc'),
      limit(filters.limit || 50),
    ];

    if (filters.status) {
      constraints.push(where('status', '==', filters.status));
    }

    if (filters.userId) {
      constraints.push(where('customerId', '==', filters.userId));
    }

    const q = query(collection(db, 'loan_applications'), ...constraints);
    const snapshot = await getDocs(q);
    const results: any[] = [];

    snapshot.forEach((doc) => {
      const data = doc.data();

      // Apply search term filter
      if (
        filters.searchTerm &&
        !data.customerName?.toLowerCase().includes(filters.searchTerm.toLowerCase()) &&
        !data.customerEmail?.toLowerCase().includes(filters.searchTerm.toLowerCase())
      ) {
        return;
      }

      results.push({
        id: doc.id,
        ...data,
        createdAt: data.createdAt?.toDate?.(),
      });
    });

    return results;
  } catch (error) {
    console.error('Error searching loan applications:', error);
    return [];
  }
}

// Search savings goals
export async function searchSavingsGoals(
  userId: string,
  filters: SearchFilters = {}
): Promise<any[]> {
  try {
    const constraints: QueryConstraint[] = [
      where('userId', '==', userId),
      orderBy(filters.sortBy === 'amount' ? 'targetAmount' : 'createdAt', filters.sortOrder === 'asc' ? 'asc' : 'desc'),
      limit(filters.limit || 50),
    ];

    if (filters.type) {
      constraints.push(where('category', '==', filters.type));
    }

    if (filters.status) {
      constraints.push(where('status', '==', filters.status));
    }

    const q = query(collection(db, 'savings_goals'), ...constraints);
    const snapshot = await getDocs(q);
    const results: any[] = [];

    snapshot.forEach((doc) => {
      const data = doc.data();

      if (
        filters.searchTerm &&
        !data.name?.toLowerCase().includes(filters.searchTerm.toLowerCase())
      ) {
        return;
      }

      results.push({
        id: doc.id,
        ...data,
        createdAt: data.createdAt?.toDate?.(),
      });
    });

    return results;
  } catch (error) {
    console.error('Error searching savings goals:', error);
    return [];
  }
}

// Fuzzy search utility for client-side filtering
export function fuzzySearch<T>(
  items: T[],
  searchTerm: string,
  fields: (keyof T)[]
): T[] {
  if (!searchTerm) return items;

  const searchLower = searchTerm.toLowerCase();

  return items.filter((item) =>
    fields.some((field) => {
      const value = item[field];
      if (typeof value === 'string') {
        return value.toLowerCase().includes(searchLower);
      }
      return false;
    })
  );
}

// Filter items by multiple criteria
export function filterItems<T extends Record<string, any>>(
  items: T[],
  filters: Record<string, any>
): T[] {
  return items.filter((item) =>
    Object.entries(filters).every(([key, value]) => {
      if (value === undefined || value === null || value === '') {
        return true;
      }
      return item[key] === value;
    })
  );
}

// Sort items
export function sortItems<T extends Record<string, any>>(
  items: T[],
  sortBy: keyof T,
  order: 'asc' | 'desc' = 'asc'
): T[] {
  return [...items].sort((a, b) => {
    const aVal = a[sortBy];
    const bVal = b[sortBy];

    if (aVal < bVal) {
      return order === 'asc' ? -1 : 1;
    }
    if (aVal > bVal) {
      return order === 'asc' ? 1 : -1;
    }
    return 0;
  });
}

// Paginate items
export function paginateItems<T>(
  items: T[],
  page: number,
  pageSize: number
): { items: T[]; total: number; pages: number } {
  const start = (page - 1) * pageSize;
  const end = start + pageSize;

  return {
    items: items.slice(start, end),
    total: items.length,
    pages: Math.ceil(items.length / pageSize),
  };
}

// Group items by a field
export function groupItems<T extends Record<string, any>>(
  items: T[],
  groupBy: keyof T
): Record<string, T[]> {
  return items.reduce((acc: Record<string, T[]>, item) => {
    const key = String(item[groupBy]);
    if (!acc[key]) {
      acc[key] = [];
    }
    acc[key].push(item);
    return acc;
  }, {});
}

// Advanced search with scoring (for relevance ranking)
export function advancedSearch<T extends Record<string, any>>(
  items: T[],
  searchTerm: string,
  fields: (keyof T)[]
): Array<{ item: T; score: number }> {
  if (!searchTerm) {
    return items.map((item) => ({ item, score: 1 }));
  }

  const searchLower = searchTerm.toLowerCase();
  const results: Array<{ item: T; score: number }> = [];

  items.forEach((item) => {
    let score = 0;

    fields.forEach((field) => {
      const value = item[field];
      if (typeof value === 'string') {
        const valueLower = value.toLowerCase();

        // Exact match
        if (valueLower === searchLower) {
          score += 100;
        }
        // Starts with
        else if (valueLower.startsWith(searchLower)) {
          score += 50;
        }
        // Contains
        else if (valueLower.includes(searchLower)) {
          score += 25;
        }
      }
    });

    if (score > 0) {
      results.push({ item, score });
    }
  });

  // Sort by score descending
  return results.sort((a, b) => b.score - a.score);
}
