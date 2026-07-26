/**
 * Organization Management System
 */

export interface Organization {
  id: string;
  name: string;
  type: 'bank' | 'microfinance' | 'cooperative' | 'sacco' | 'other';
  registrationNumber: string;
  description: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  district: string;
  registeredDate: Date;
  status: 'active' | 'suspended' | 'inactive';
  logo?: string;
  website?: string;
  adminId: string;
  staffCount: number;
  customerCount: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface OrganizationSettings {
  organizationId: string;
  loanMinAmount: number;
  loanMaxAmount: number;
  maxInstallments: number;
  interestRate: number;
  defaultTrustScoreThreshold: number;
  kycRequired: boolean;
  biometricRequired: boolean;
  dailyTransactionLimit: number;
  monthlyTransactionLimit: number;
  createdAt: Date;
  updatedAt: Date;
}

export const organizationTypes = [
  { value: 'bank', label: 'Bank' },
  { value: 'microfinance', label: 'Microfinance Institution' },
  { value: 'cooperative', label: 'Cooperative' },
  { value: 'sacco', label: 'SACCO (Savings & Credit Cooperative)' },
  { value: 'other', label: 'Other' },
];

export function generateOrgRegistrationId(): string {
  const year = new Date().getFullYear();
  const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
  return `DIPO-ORG-${year}-${random}`;
}

export function validateOrganization(org: Partial<Organization>): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (!org.name?.trim()) errors.push('Organization name is required');
  if (!org.type) errors.push('Organization type is required');
  if (!org.registrationNumber?.trim()) errors.push('Registration number is required');
  if (!org.email?.trim()) errors.push('Email is required');
  if (!org.phone?.trim()) errors.push('Phone is required');
  if (!org.address?.trim()) errors.push('Address is required');
  if (!org.city?.trim()) errors.push('City is required');
  if (!org.district?.trim()) errors.push('District is required');

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (org.email && !emailRegex.test(org.email)) {
    errors.push('Invalid email format');
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}
