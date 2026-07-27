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
import { Mail, Phone, Smartphone, ShieldCheck, Sparkles } from 'lucide-react';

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
      <div className="rounded-2xl border border-dipo-gold/20 bg-dipo-cream-dark p-3">
        <div className="flex items-center gap-2 text-sm font-semibold text-dipo-navy">
          <ShieldCheck className="h-4 w-4 text-dipo-gold" />
          Choose a secure sign-in method
        </div>
        <p className="mt-1 text-xs text-muted-foreground">Your authentication stays protected with the same trusted experience across the app.</p>
      </div>

      {/* Login Method Selector */}
      <div className="overflow-x-auto border-b border-border">
        <div className="flex min-w-max gap-1">
        <button
          type="button"
          onClick={() => setLoginMethod('email')}
          className={`flex min-w-[90px] items-center justify-center gap-2 border-b-2 px-2 py-3 text-[11px] font-medium transition sm:text-sm ${
            loginMethod === 'email'
              ? 'border-dipo-navy text-dipo-navy'
              : 'border-transparent text-muted-foreground hover:text-foreground'
          }`}
        >
          <Mail className="h-4 w-4" />
          Email
        </button>
        <button
          type="button"
          onClick={() => setLoginMethod('phone_pin')}
          className={`flex min-w-[120px] items-center justify-center gap-2 border-b-2 px-2 py-3 text-[11px] font-medium transition sm:text-sm ${
            loginMethod === 'phone_pin'
              ? 'border-dipo-navy text-dipo-navy'
              : 'border-transparent text-muted-foreground hover:text-foreground'
          }`}
        >
          <Phone className="h-4 w-4" />
          Phone + PIN
        </button>
        <button
          type="button"
          onClick={() => { setLoginMethod('otp'); setOtpSent(false); setOtpCode('') }}
          className={`flex min-w-[90px] items-center justify-center gap-2 border-b-2 px-2 py-3 text-[11px] font-medium transition sm:text-sm ${
            loginMethod === 'otp'
              ? 'border-dipo-navy text-dipo-navy'
              : 'border-transparent text-muted-foreground hover:text-foreground'
          }`}
        >
          <Mail className="h-4 w-4" />
          OTP
        </button>
        <button
          type="button"
          onClick={() => handleBioPayLogin()}
          className="flex min-w-[100px] items-center justify-center gap-2 border-b-2 border-transparent px-2 py-3 text-[11px] font-medium text-muted-foreground transition hover:text-foreground sm:text-sm"
        >
          <Smartphone className="h-4 w-4" />
          BioPay
        </button>
        </div>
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

          <Link href="/auth/forgot-password" className="block text-center text-sm font-medium text-dipo-navy hover:underline">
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
          <Link href="/auth/signup" className="font-medium text-dipo-navy hover:underline">
            Sign up
          </Link>
        </p>
      </div>
    </div>
  );
}
