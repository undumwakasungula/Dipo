import { doc, updateDoc, getDoc, Timestamp } from 'firebase/firestore';
import { db } from './firebase';
import { validatePIN } from './validation';

export interface PINData {
  pinHash: string;
  pinSetDate: Date;
  pinAttempts: number;
  pinLockedUntil?: Date;
}

// Simple PIN hash (in production, use bcrypt or similar)
export function hashPIN(pin: string): string {
  let hash = 0;
  for (let i = 0; i < pin.length; i++) {
    const char = pin.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32bit integer
  }
  return Math.abs(hash).toString(36);
}

export function verifyPIN(pin: string, hash: string): boolean {
  return hashPIN(pin) === hash;
}

// Set PIN for user
export async function setPINForUser(userId: string, pin: string): Promise<void> {
  const validation = validatePIN(pin);
  if (!validation.valid) {
    throw new Error(validation.errors[0]);
  }

  const pinHash = hashPIN(pin);
  await updateDoc(doc(db, 'users', userId), {
    pinHash,
    pinSetDate: Timestamp.now(),
    pinAttempts: 0,
    updatedAt: Timestamp.now(),
  });
}

// Verify PIN login
export async function verifyPINLogin(userId: string, pin: string): Promise<boolean> {
  const userDoc = await getDoc(doc(db, 'users', userId));
  if (!userDoc.exists()) {
    throw new Error('User not found');
  }

  const userData = userDoc.data();

  // Check if PIN is locked
  if (userData.pinLockedUntil) {
    const lockedUntil = new Date(userData.pinLockedUntil.seconds * 1000);
    if (new Date() < lockedUntil) {
      throw new Error('Account locked. Try again later');
    }
  }

  // Verify PIN
  const isValid = verifyPIN(pin, userData.pinHash);

  if (!isValid) {
    // Increment attempt counter
    let attempts = (userData.pinAttempts || 0) + 1;
    let lockUntil = null;

    // Lock after 3 failed attempts for 30 minutes
    if (attempts >= 3) {
      lockUntil = new Date(Date.now() + 30 * 60 * 1000);
    }

    await updateDoc(doc(db, 'users', userId), {
      pinAttempts: attempts,
      ...(lockUntil && { pinLockedUntil: Timestamp.fromDate(lockUntil) }),
      updatedAt: Timestamp.now(),
    });

    throw new Error('Invalid PIN');
  }

  // Reset attempts on successful login
  await updateDoc(doc(db, 'users', userId), {
    pinAttempts: 0,
    pinLockedUntil: null,
    updatedAt: Timestamp.now(),
  });

  return true;
}

// Reset PIN
export async function resetPINForUser(userId: string): Promise<void> {
  await updateDoc(doc(db, 'users', userId), {
    pinHash: null,
    pinSetDate: null,
    pinAttempts: 0,
    pinLockedUntil: null,
    updatedAt: Timestamp.now(),
  });
}
