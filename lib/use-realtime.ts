import { useEffect, useState, useCallback } from 'react';
import {
  collection,
  query,
  where,
  onSnapshot,
  QueryConstraint,
  DocumentData,
} from 'firebase/firestore';
import { db } from './firebase';

export function useRealtimeData<T = DocumentData>(
  collectionName: string,
  constraints: QueryConstraint[] = [],
  enabled = true
) {
  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!enabled) {
      setLoading(false);
      return;
    }

    try {
      const q = query(collection(db, collectionName), ...constraints);

      const unsubscribe = onSnapshot(
        q,
        (snapshot) => {
          const items: T[] = [];
          snapshot.forEach((doc) => {
            items.push({
              id: doc.id,
              ...doc.data(),
            } as T);
          });
          setData(items);
          setLoading(false);
        },
        (err) => {
          console.error(`Error listening to ${collectionName}:`, err);
          setError(err as Error);
          setLoading(false);
        }
      );

      return () => unsubscribe();
    } catch (err) {
      console.error(`Error setting up listener for ${collectionName}:`, err);
      setError(err as Error);
      setLoading(false);
    }
  }, [collectionName, constraints, enabled]);

  return { data, loading, error };
}

// Hook for real-time user wallet updates
export function useRealtimeWallet(userId: string | null) {
  return useRealtimeData(
    'wallets',
    userId ? [where('userId', '==', userId)] : [],
    !!userId
  );
}

// Hook for real-time loan updates
export function useRealtimeLoans(userId: string | null) {
  return useRealtimeData(
    'loans',
    userId ? [where('userId', '==', userId)] : [],
    !!userId
  );
}

// Hook for real-time transaction updates
export function useRealtimeTransactions(userId: string | null) {
  return useRealtimeData(
    'transactions',
    userId ? [where('userId', '==', userId)] : [],
    !!userId
  );
}

// Hook for real-time loan applications
export function useRealtimeLoanApplications(userId: string | null = null) {
  if (userId) {
    return useRealtimeData(
      'loan_applications',
      [where('customerId', '==', userId)],
      !!userId
    );
  }
  // For staff, get all applications
  return useRealtimeData('loan_applications', []);
}

// Hook for real-time notifications
export function useRealtimeNotifications(userId: string | null) {
  return useRealtimeData(
    'notifications',
    userId ? [where('userId', '==', userId)] : [],
    !!userId
  );
}

// Hook for real-time savings goals
export function useRealtimeSavingsGoals(userId: string | null) {
  return useRealtimeData(
    'savings_goals',
    userId ? [where('userId', '==', userId)] : [],
    !!userId
  );
}

// Hook for real-time savings groups
export function useRealtimeSavingsGroups(userId: string | null) {
  return useRealtimeData(
    'savings_groups',
    userId ? [where('memberIds', 'array-contains', userId)] : [],
    !!userId
  );
}

// Hook for real-time KYC documents
export function useRealtimeKYC(userId: string | null) {
  return useRealtimeData(
    'kyc_documents',
    userId ? [where('userId', '==', userId)] : [],
    !!userId
  );
}

// Hook for real-time user data
export function useRealtimeUser(userId: string | null) {
  const [user, setUser] = useState<DocumentData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!userId) {
      setLoading(false);
      return;
    }

    try {
      const userRef = collection(db, 'users');
      const q = query(userRef, where('id', '==', userId));

      const unsubscribe = onSnapshot(
        q,
        (snapshot) => {
          if (!snapshot.empty) {
            setUser({
              id: snapshot.docs[0].id,
              ...snapshot.docs[0].data(),
            });
          }
          setLoading(false);
        },
        (err) => {
          console.error('Error listening to user:', err);
          setError(err as Error);
          setLoading(false);
        }
      );

      return () => unsubscribe();
    } catch (err) {
      console.error('Error setting up user listener:', err);
      setError(err as Error);
      setLoading(false);
    }
  }, [userId]);

  return { user, loading, error };
}
