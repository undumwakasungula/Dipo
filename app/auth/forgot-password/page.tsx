'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/lib/auth-context';
import { toast } from 'sonner';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const { resetPassword } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      await resetPassword(email);
      setSubmitted(true);
      toast.success('Password reset email sent! Check your inbox.');
    } catch (error: any) {
      toast.error(error.message || 'Failed to send reset email');
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="space-y-6">
        <div className="rounded-lg bg-green-50 border border-green-200 p-4">
          <h2 className="font-semibold text-green-900 mb-2">Email Sent</h2>
          <p className="text-green-800 text-sm mb-4">
            We&apos;ve sent a password reset link to <strong>{email}</strong>. Check your inbox and follow the link to reset your password.
          </p>
          <p className="text-green-800 text-sm">
            Didn&apos;t receive the email? Check your spam folder or try again.
          </p>
        </div>

        <div className="flex gap-4">
          <Link href="/auth/login" className="button-primary flex-1 text-center">
            Back to Login
          </Link>
          <button
            onClick={() => setSubmitted(false)}
            className="button-secondary flex-1"
          >
            Try Another Email
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold mb-2">Reset Your Password</h1>
        <p className="text-muted-foreground">
          Enter your email address and we&apos;ll send you a link to reset your password.
        </p>
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">Email Address</label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="your@email.com"
          className="input w-full"
          required
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className="button-primary w-full"
      >
        {loading ? 'Sending...' : 'Send Reset Link'}
      </button>

      <div className="text-center">
        <p className="text-sm text-muted-foreground">
          Remember your password?{' '}
          <Link href="/auth/login" className="text-primary font-medium hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </form>
  );
}
