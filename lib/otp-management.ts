import { db } from './firebase';
import { doc, setDoc, getDoc, updateDoc, Timestamp, deleteDoc } from 'firebase/firestore';

export interface OTPRecord {
  email: string;
  otp: string;
  createdAt: Date;
  expiresAt: Date;
  attempts: number;
  verified: boolean;
}

// Generate random 6-digit OTP
export function generateOTP(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

// Send OTP (simulated - in production use Twilio/SendGrid)
export async function sendOTP(email: string): Promise<string> {
  const otp = generateOTP();
  const now = new Date();
  const expiresAt = new Date(now.getTime() + 10 * 60000); // 10 minutes

  try {
    // Store OTP record
    await setDoc(doc(db, 'otp_records', email), {
      email,
      otp,
      createdAt: Timestamp.fromDate(now),
      expiresAt: Timestamp.fromDate(expiresAt),
      attempts: 0,
      verified: false,
    });

    // In production, send via email/SMS:
    // await sendEmail(email, `Your DIPO OTP is: ${otp}. Valid for 10 minutes.`);
    console.log(`[OTP] Email: ${email}, OTP: ${otp}`);

    return otp;
  } catch (error) {
    console.error('Error sending OTP:', error);
    throw new Error('Failed to send OTP');
  }
}

// Verify OTP
export async function verifyOTP(email: string, otp: string): Promise<boolean> {
  try {
    const otpRef = doc(db, 'otp_records', email);
    const otpSnap = await getDoc(otpRef);

    if (!otpSnap.exists()) {
      throw new Error('OTP not found');
    }

    const otpData = otpSnap.data() as OTPRecord;

    // Check if expired
    if (new Date() > otpData.expiresAt.toDate()) {
      await deleteDoc(otpRef);
      throw new Error('OTP expired');
    }

    // Check attempts
    if (otpData.attempts >= 3) {
      await deleteDoc(otpRef);
      throw new Error('Too many attempts. Please request a new OTP.');
    }

    // Verify OTP
    if (otpData.otp !== otp) {
      await updateDoc(otpRef, {
        attempts: otpData.attempts + 1,
      });
      throw new Error('Invalid OTP');
    }

    // Mark as verified
    await updateDoc(otpRef, {
      verified: true,
    });

    return true;
  } catch (error: any) {
    throw new Error(error.message || 'OTP verification failed');
  }
}

// Clean up expired OTPs (run periodically)
export async function cleanupExpiredOTPs(): Promise<void> {
  try {
    // In production, use batch delete for expired OTP records
    console.log('Cleanup expired OTPs');
  } catch (error) {
    console.error('Error cleaning up OTPs:', error);
  }
}

// Get OTP record for verification
export async function getOTPRecord(email: string): Promise<OTPRecord | null> {
  try {
    const otpSnap = await getDoc(doc(db, 'otp_records', email));
    return otpSnap.exists() ? (otpSnap.data() as OTPRecord) : null;
  } catch (error) {
    console.error('Error getting OTP record:', error);
    return null;
  }
}

// Delete OTP record after successful login
export async function deleteOTPRecord(email: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'otp_records', email));
  } catch (error) {
    console.error('Error deleting OTP record:', error);
  }
}
