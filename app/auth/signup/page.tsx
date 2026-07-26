'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/lib/auth-context';
import { toast } from 'sonner';
import { validateRegistrationForm, formatPhoneNumber } from '@/lib/validation';

const malawiDistricts = [
  'Lilongwe', 'Blantyre', 'Mzuzu', 'Kasungu', 'Nkhata Bay', 'Ntchisi',
  'Dedza', 'Dowa', 'Salima', 'Machinga', 'Mangochi', 'Chiradzulu',
  'Mulanje', 'Phalombe', 'Thyolo', 'Chikwawa', 'Nsanje', 'Zomba',
  'Balaka', 'Neno', 'Mchinji', 'Likoma', 'Chitipa', 'Karonga',
  'Rumphi', 'Mzimba'
];

export default function SignupPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [nationalId, setNationalId] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [gender, setGender] = useState('');
  const [district, setDistrict] = useState('');
  const [address, setAddress] = useState('');
  const [role, setRole] = useState('customer');
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1); // Multi-step form
  const { signup } = useAuth();
  const router = useRouter();

  const handleNext = async () => {
    if (step === 1) {
      if (!fullName.trim() || !email.trim() || !password.trim() || !phone.trim()) {
        toast.error('Please fill in all required fields');
        return;
      }
      if (password !== confirmPassword) {
        toast.error('Passwords do not match');
        return;
      }
      if (password.length < 8) {
        toast.error('Password must be at least 8 characters');
        return;
      }
      setStep(2);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (step === 1) {
      handleNext();
      return;
    }

    setLoading(true);
    try {
      // Validate all form data
      const validation = validateRegistrationForm({
        email,
        password,
        confirmPassword,
        fullName,
        phone,
        nationalId,
        dateOfBirth,
        gender,
        district,
        address,
      });

      if (!validation.valid) {
        validation.errors.forEach(err => toast.error(err));
        setLoading(false);
        return;
      }

      // Create account with additional fields
      const userData = {
        email,
        password,
        fullName,
        phone: formatPhoneNumber(phone),
        nationalId,
        dateOfBirth,
        gender,
        district,
        address,
        role,
      };

      await signup(email, password, fullName, role);
      
      // Save additional fields to Firestore user profile
      // This will be handled in auth-context signup method
      toast.success('Account created successfully! Redirecting...');
      router.push('/auth/login');
    } catch (error: any) {
      toast.error(error.message || 'Signup failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Progress indicator */}
      <div className="flex gap-2 mb-6">
        <div className={`flex-1 h-1 rounded ${step >= 1 ? 'bg-blue-600' : 'bg-gray-200'}`}></div>
        <div className={`flex-1 h-1 rounded ${step >= 2 ? 'bg-blue-600' : 'bg-gray-200'}`}></div>
      </div>

      {/* Step 1: Basic Information */}
      {step === 1 && (
        <>
          <h2 className="text-xl font-semibold mb-4">Basic Information</h2>

          <div>
            <label className="block text-sm font-medium mb-2">Full Name *</label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="John Doe"
              className="input w-full"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Email *</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="your@email.com"
              className="input w-full"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Phone Number *</label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="0123456789"
              className="input w-full"
              required
            />
            <p className="text-xs text-muted-foreground mt-1">Malawi format: 0123456789</p>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Password *</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="input w-full"
              required
            />
            <p className="text-xs text-muted-foreground mt-1">Min 8 chars, mix of upper/lower, numbers, and symbols</p>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Confirm Password *</label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="••••••••"
              className="input w-full"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Account Type</label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="input w-full"
            >
              <option value="customer">Customer</option>
              <option value="loan_officer">Loan Officer</option>
              <option value="admin">Admin</option>
            </select>
          </div>

          <button
            type="button"
            onClick={handleNext}
            disabled={loading}
            className="button-primary w-full"
          >
            Next: Personal Details
          </button>
        </>
      )}

      {/* Step 2: Personal Details */}
      {step === 2 && (
        <>
          <h2 className="text-xl font-semibold mb-4">Personal Details</h2>

          <div>
            <label className="block text-sm font-medium mb-2">National ID</label>
            <input
              type="text"
              value={nationalId}
              onChange={(e) => setNationalId(e.target.value.toUpperCase())}
              placeholder="AB123456"
              maxLength={8}
              className="input w-full"
            />
            <p className="text-xs text-muted-foreground mt-1">Optional: 8 alphanumeric characters</p>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Date of Birth</label>
            <input
              type="date"
              value={dateOfBirth}
              onChange={(e) => setDateOfBirth(e.target.value)}
              className="input w-full"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Gender</label>
            <select
              value={gender}
              onChange={(e) => setGender(e.target.value)}
              className="input w-full"
            >
              <option value="">Select gender...</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">District</label>
            <select
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              className="input w-full"
            >
              <option value="">Select district...</option>
              {malawiDistricts.map(d => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Physical Address</label>
            <textarea
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Street address, city, or landmark"
              maxLength={200}
              rows={3}
              className="input w-full"
            />
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setStep(1)}
              disabled={loading}
              className="flex-1 button-secondary"
            >
              Back
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 button-primary"
            >
              {loading ? 'Creating account...' : 'Create Account'}
            </button>
          </div>
        </>
      )}

      <div className="text-center mt-6">
        <p className="text-sm text-muted-foreground">
          Already have an account?{' '}
          <Link href="/auth/login" className="text-primary font-medium hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </form>
  );
}
