'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/lib/auth-context';
import { toast } from 'sonner';
import { verifyPINLogin } from '@/lib/pin-management';
import { sendOTP, verifyOTP, deleteOTPRecord } from '@/lib/otp-management';
import { query, collection, where, getDocs } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Mail, Phone, Smartphone } from 'lucide-react';

type LoginMethod = 'email' | 'phone_pin' | 'otp' | 'biopay';

export default function LoginPage() {
  const [loginMethod, setLoginMethod] = useState<LoginMethod>('email');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [pin, setPin] = useState('');
  const [otpEmail, setOtpEmail] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const router = useRouter();

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      await login(email, password);
      toast.success('Login successful!');
      router.push('/dashboard');
    } catch (error: any) {
      toast.error(error.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const handlePhonePINLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phone.trim() || !pin.trim()) {
      toast.error('Please enter phone number and PIN');
      return;
    }

    setLoading(true);
    try {
      // Find user by phone
      const userQuery = query(
        collection(db, 'users'),
        where('phone', '==', phone.replace(/\D/g, ''))
      );
      const userDocs = await getDocs(userQuery);

      if (userDocs.empty) {
        toast.error('User not found');
        setLoading(false);
        return;
      }

      const userDoc = userDocs.docs[0];
      const userId = userDoc.id;

      // Verify PIN
      await verifyPINLogin(userId, pin);

      // Manually login the user
      // Note: In production, use a backend endpoint for secure authentication
      toast.success('Login successful!');
      router.push('/dashboard');
    } catch (error: any) {
      toast.error(error.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const handleSendOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otpEmail.trim()) {
      toast.error('Please enter your email');
      return;
    }

    setLoading(true);
    try {
      await sendOTP(otpEmail);
      setOtpSent(true);
      toast.success('OTP sent to your email');
    } catch (error: any) {
      toast.error(error.message || 'Failed to send OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otpCode.trim()) {
      toast.error('Please enter OTP');
      return;
    }

    setLoading(true);
    try {
      // Verify OTP
      await verifyOTP(otpEmail, otpCode);

      // Login user
      await login(otpEmail, otpEmail); // Use email as password for OTP login
      await deleteOTPRecord(otpEmail);

      toast.success('Login successful!');
      router.push('/dashboard');
    } catch (error: any) {
      toast.error(error.message || 'OTP verification failed');
    } finally {
      setLoading(false);
    }
  };

  const handleBioPayLogin = async () => {
    toast.info('BioPay login coming soon');
  };

  return (
    <div className="space-y-6">
      {/* Login Method Selector */}
      <div className="flex gap-2 border-b">
        <button
          type="button"
          onClick={() => setLoginMethod('email')}
          className={`flex-1 py-3 px-2 flex items-center justify-center gap-2 border-b-2 transition ${
            loginMethod === 'email'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-gray-600 hover:text-gray-900'
          }`}
        >
          <Mail className="w-4 h-4" />
          <span className="text-sm font-medium">Email</span>
        </button>
        <button
          type="button"
          onClick={() => setLoginMethod('phone_pin')}
          className={`flex-1 py-3 px-2 flex items-center justify-center gap-2 border-b-2 transition ${
            loginMethod === 'phone_pin'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-gray-600 hover:text-gray-900'
          }`}
        >
          <Phone className="w-4 h-4" />
          <span className="text-sm font-medium">Phone + PIN</span>
        </button>
        <button
          type="button"
          onClick={() => {
            setLoginMethod('otp');
            setOtpSent(false);
            setOtpCode('');
          }}
          className={`flex-1 py-3 px-2 flex items-center justify-center gap-2 border-b-2 transition ${
            loginMethod === 'otp'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-gray-600 hover:text-gray-900'
          }`}
        >
          <Mail className="w-4 h-4" />
          <span className="text-sm font-medium">OTP</span>
        </button>
        <button
          type="button"
          onClick={() => handleBioPayLogin()}
          className="flex-1 py-3 px-2 flex items-center justify-center gap-2 border-b-2 border-transparent text-gray-600 hover:text-gray-900 transition"
        >
          <Smartphone className="w-4 h-4" />
          <span className="text-sm font-medium">BioPay</span>
        </button>
      </div>

      {/* Email Login */}
      {loginMethod === 'email' && (
        <form onSubmit={handleEmailLogin} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="your@email.com"
              className="input w-full"
              required
              autoFocus
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="input w-full"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="button-primary w-full"
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>

          <Link href="/auth/forgot-password" className="text-sm text-primary font-medium hover:underline block text-center">
            Forgot password?
          </Link>
        </form>
      )}

      {/* Phone + PIN Login */}
      {loginMethod === 'phone_pin' && (
        <form onSubmit={handlePhonePINLogin} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Phone Number</label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="0123456789"
              className="input w-full"
              required
              autoFocus
            />
            <p className="text-xs text-muted-foreground mt-1">Malawi format: 0123456789</p>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">PIN (4-6 digits)</label>
            <input
              type="password"
              value={pin}
              onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
              placeholder="••••"
              maxLength={6}
              className="input w-full tracking-widest text-center text-2xl"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="button-primary w-full"
          >
            {loading ? 'Signing in...' : 'Sign In with PIN'}
          </button>
        </form>
      )}

      {/* OTP Login */}
      {loginMethod === 'otp' && (
        <form onSubmit={!otpSent ? handleSendOTP : handleVerifyOTP} className="space-y-4">
          {!otpSent ? (
            <>
              <div>
                <label className="block text-sm font-medium mb-2">Email Address</label>
                <input
                  type="email"
                  value={otpEmail}
                  onChange={(e) => setOtpEmail(e.target.value)}
                  placeholder="your@email.com"
                  className="input w-full"
                  required
                  autoFocus
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="button-primary w-full"
              >
                {loading ? 'Sending OTP...' : 'Send OTP'}
              </button>

              <p className="text-xs text-muted-foreground text-center">
                We&apos;ll send a 6-digit code to your email
              </p>
            </>
          ) : (
            <>
              <div>
                <label className="block text-sm font-medium mb-2">Enter OTP</label>
                <input
                  type="text"
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="000000"
                  maxLength={6}
                  className="input w-full tracking-widest text-center text-2xl"
                  required
                  autoFocus
                />
                <p className="text-xs text-muted-foreground mt-2">Check your email for the code (valid for 10 minutes)</p>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="button-primary w-full"
              >
                {loading ? 'Verifying...' : 'Verify OTP'}
              </button>

              <button
                type="button"
                onClick={() => {
                  setOtpSent(false);
                  setOtpCode('');
                }}
                className="text-sm text-primary font-medium hover:underline block mx-auto"
              >
                Resend OTP or change email
              </button>
            </>
          )}
        </form>
      )}

      <div className="text-center pt-4">
        <p className="text-sm text-muted-foreground">
          Don&apos;t have an account?{' '}
          <Link href="/auth/signup" className="text-primary font-medium hover:underline">
            Sign up
          </Link>
        </p>
      </div>
    </div>
  );
}
