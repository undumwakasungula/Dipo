import { Timestamp } from 'firebase/firestore';

export type AccountStatus = 'active' | 'suspended' | 'inactive' | 'locked';

export interface AccountStatusChange {
  id: string;
  userId: string;
  changedBy: string;
  previousStatus: AccountStatus;
  newStatus: AccountStatus;
  reason: string;
  notes?: string;
  createdAt: Date;
}

export interface AccountStatusLog {
  userId: string;
  status: AccountStatus;
  reason?: string;
  changedBy?: string;
  changedAt: Date;
}

export const accountStatuses = [
  { value: 'active', label: 'Active', color: 'bg-green-100 text-green-800', description: 'Account is active and operational' },
  { value: 'suspended', label: 'Suspended', color: 'bg-yellow-100 text-yellow-800', description: 'Account temporarily suspended' },
  { value: 'inactive', label: 'Inactive', color: 'bg-gray-100 text-gray-800', description: 'Account inactive' },
  { value: 'locked', label: 'Locked', color: 'bg-red-100 text-red-800', description: 'Account locked due to security' },
];

export const suspensionReasons = [
  { value: 'kyc_required', label: 'KYC Verification Required' },
  { value: 'overdue_payments', label: 'Overdue Loan Payments' },
  { value: 'fraud_suspected', label: 'Suspected Fraudulent Activity' },
  { value: 'policy_violation', label: 'Policy Violation' },
  { value: 'admin_request', label: 'Admin Request' },
  { value: 'identity_unverified', label: 'Identity Unverified' },
  { value: 'high_risk', label: 'High Risk Assessment' },
  { value: 'other', label: 'Other' },
];

export function getStatusDisplay(status: AccountStatus): { label: string; color: string; description: string } {
  const found = accountStatuses.find(s => s.value === status);
  return found || accountStatuses[0];
}

export function canSuspendAccount(userRole: string): boolean {
  return ['admin', 'loan_officer'].includes(userRole);
}

export function canActivateAccount(userRole: string): boolean {
  return ['admin', 'loan_officer'].includes(userRole);
}

export function getSuspensionReasonLabel(reason: string): string {
  const found = suspensionReasons.find(r => r.value === reason);
  return found?.label || reason;
}

export function validateStatusChange(
  currentStatus: AccountStatus,
  newStatus: AccountStatus,
  reason?: string
): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  // Cannot suspend inactive or already suspended
  if (newStatus === 'suspended' && (currentStatus === 'suspended' || currentStatus === 'locked')) {
    errors.push('Account is already in a suspended or locked state');
  }

  // Cannot activate locked accounts without special handling
  if (newStatus === 'active' && currentStatus === 'locked') {
    errors.push('Locked accounts must be unlocked first');
  }

  // Reason required for suspension
  if (newStatus === 'suspended' && !reason?.trim()) {
    errors.push('Reason for suspension is required');
  }

  // Reason recommended for other changes
  if (['inactive', 'locked'].includes(newStatus) && !reason?.trim()) {
    errors.push(`Reason for ${newStatus} status is required`);
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

export function getAccountRestrictionsForStatus(status: AccountStatus): {
  canTransfer: boolean;
  canBorrow: boolean;
  canSave: boolean;
  canWithdraw: boolean;
  message?: string;
} {
  const restrictions = {
    active: { canTransfer: true, canBorrow: true, canSave: true, canWithdraw: true },
    suspended: { canTransfer: false, canBorrow: false, canSave: false, canWithdraw: false, message: 'Account suspended' },
    inactive: { canTransfer: false, canBorrow: false, canSave: true, canWithdraw: true, message: 'Account inactive' },
    locked: { canTransfer: false, canBorrow: false, canSave: false, canWithdraw: false, message: 'Account locked' },
  };

  return restrictions[status];
}

export function calculateSuspensionDuration(reason: string): number | null {
  // Returns days, or null for indefinite
  const durations: Record<string, number> = {
    kyc_required: 30,
    overdue_payments: 7,
    fraud_suspected: null, // Indefinite
    policy_violation: 14,
    admin_request: null,
    identity_unverified: 30,
    high_risk: 14,
  };

  return durations[reason] || null;
}

export function shouldAutoReactivate(status: AccountStatus, suspensionDate: Date, reason: string): boolean {
  if (status !== 'suspended') return false;

  const duration = calculateSuspensionDuration(reason);
  if (!duration) return false;

  const daysSuspended = Math.floor((new Date().getTime() - suspensionDate.getTime()) / (1000 * 60 * 60 * 24));
  return daysSuspended >= duration;
}
