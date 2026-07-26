import { Timestamp } from 'firebase/firestore';

export interface Guarantor {
  id: string;
  loanId: string;
  borrowerId: string;
  guarantorId: string;
  guarantorName: string;
  guarantorPhone: string;
  guarantorDIPOId: string;
  relationship: string;
  status: 'pending' | 'accepted' | 'rejected';
  invitationSentAt: Date;
  respondedAt?: Date;
  rejectionReason?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface GuarantorRequest {
  loanId: string;
  borrowerId: string;
  guarantorPhone: string;
  guarantorName: string;
  relationship: string;
}

export function validateGuarantorRequest(request: GuarantorRequest): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (!request.loanId?.trim()) errors.push('Loan ID is required');
  if (!request.borrowerId?.trim()) errors.push('Borrower ID is required');
  if (!request.guarantorPhone?.trim()) errors.push('Guarantor phone is required');
  if (!request.guarantorName?.trim()) errors.push('Guarantor name is required');
  if (!request.relationship?.trim()) errors.push('Relationship is required');

  // Phone validation
  const phoneRegex = /^[\+]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{4,6}$/;
  if (request.guarantorPhone && !phoneRegex.test(request.guarantorPhone)) {
    errors.push('Invalid phone number format');
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

export const guarantorRelationships = [
  'Spouse',
  'Parent',
  'Sibling',
  'Child',
  'Extended Family',
  'Friend',
  'Colleague',
  'Business Partner',
  'Other',
];

export function getGuarantorStatus(status: string): { label: string; color: string } {
  const statusMap: Record<string, { label: string; color: string }> = {
    pending: { label: 'Pending Response', color: 'bg-yellow-100 text-yellow-800' },
    accepted: { label: 'Accepted', color: 'bg-green-100 text-green-800' },
    rejected: { label: 'Rejected', color: 'bg-red-100 text-red-800' },
  };

  return statusMap[status] || { label: status, color: 'bg-gray-100 text-gray-800' };
}

export function canAddMoreGuarantors(currentCount: number, maxGuarantors: number = 3): boolean {
  return currentCount < maxGuarantors;
}

export function getRequiredGuarantors(loanAmount: number): number {
  if (loanAmount < 100000) return 0; // No guarantor needed for small loans
  if (loanAmount < 500000) return 1; // 1 guarantor for medium loans
  if (loanAmount < 1000000) return 2; // 2 guarantors for large loans
  return 3; // 3 guarantors for very large loans
}
