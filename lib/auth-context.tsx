'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import {
  User,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  sendPasswordResetEmail,
  updatePassword,
} from 'firebase/auth';
import { auth, db } from './firebase';
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';
import { generateDIPOId } from './dipo-id';
import { generateWalletID } from './wallet-id';

export interface UserProfile {
  id: string;
  email: string;
  fullName: string;
  phone?: string;
  dipoId?: string;
  walletId?: string;
  profilePicture?: string;
  role: 'customer' | 'loan_officer' | 'admin' | 'field_agent' | 'customer_support' | 'auditor' | 'staff';
  organization?: string;
  organizationId?: string;
  department?: string;
  jobTitle?: string;
  kycStatus?: 'pending' | 'verified' | 'rejected';
  trustScore?: number;
  walletBalance?: number;
  status?: 'active' | 'suspended' | 'inactive';
  createdAt: Date;
  updatedAt: Date;
}

interface AuthContextType {
  user: User | null;
  userProfile: UserProfile | null;
  loading: boolean;
  signup: (email: string, password: string, fullName: string, role: string) => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  changePassword: (newPassword: string) => Promise<void>;
  updateProfile: (updates: Partial<UserProfile>) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  // Subscribe to auth state changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (authUser) => {
      if (authUser) {
        setUser(authUser);
        // Fetch user profile from Firestore
        const userRef = doc(db, 'users', authUser.uid);
        const userSnap = await getDoc(userRef);
        if (userSnap.exists()) {
          const data = userSnap.data();
          setUserProfile({
            id: authUser.uid,
            email: authUser.email || '',
            fullName: data.fullName,
            role: data.role,
            organization: data.organization,
            organizationId: data.organizationId,
            phone: data.phone,
            dipoId: data.dipoId,
            walletId: data.walletId,
            kycStatus: data.kycStatus,
            trustScore: data.trustScore,
            profilePicture: data.profilePicture,
            status: data.status,
            createdAt: data.createdAt?.toDate() || new Date(),
            updatedAt: data.updatedAt?.toDate() || new Date(),
          });
        }
      } else {
        setUser(null);
        setUserProfile(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const signup = async (email: string, password: string, fullName: string, role: string) => {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const userId = userCredential.user.uid;
    const dipoId = generateDIPOId();
    const walletId = generateWalletID();

    // Create user profile in Firestore
    await setDoc(doc(db, 'users', userId), {
      email,
      fullName,
      dipoId,
      walletId,
      role,
      organizationId: null,
      organization: null,
      phone: '',
      kycStatus: 'pending',
      trustScore: 0,
      walletBalance: 0,
      status: 'active',
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    // Create wallet for customer
    if (role === 'customer') {
      await setDoc(doc(db, 'wallets', userId), {
        userId,
        dipoId,
        balance: 0,
        frozenBalance: 0,
        monthlyIncome: 0,
        monthlySpending: 0,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
    }
  };

  const login = async (email: string, password: string) => {
    await signInWithEmailAndPassword(auth, email, password);
  };

  const logout = async () => {
    await signOut(auth);
  };

  const resetPassword = async (email: string) => {
    await sendPasswordResetEmail(auth, email);
  };

  const changePassword = async (newPassword: string) => {
    if (!auth.currentUser) {
      throw new Error('No user logged in');
    }
    await updatePassword(auth.currentUser, newPassword);
  };

  const updateProfile = async (updates: Partial<UserProfile>) => {
    if (!user) {
      throw new Error('No user logged in');
    }
    
    const userRef = doc(db, 'users', user.uid);
    const updateData: any = {
      ...updates,
      updatedAt: new Date(),
    };
    
    // Remove id field if present
    delete updateData.id;
    
    await updateDoc(userRef, updateData);
    
    // Update local state
    setUserProfile(prev => prev ? { ...prev, ...updates, updatedAt: new Date() } : null);
  };

  return (
    <AuthContext.Provider value={{ user, userProfile, loading, signup, login, logout, resetPassword, changePassword, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
