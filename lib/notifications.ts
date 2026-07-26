/**
 * Notifications System
 */

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error' | 'transaction' | 'loan' | 'system';
  actionUrl?: string;
  actionLabel?: string;
  isRead: boolean;
  createdAt: Date;
  readAt?: Date;
}

export const notificationTypes = {
  info: { label: 'Information', icon: 'info', bgColor: 'bg-blue-50', textColor: 'text-blue-800' },
  success: { label: 'Success', icon: 'check', bgColor: 'bg-green-50', textColor: 'text-green-800' },
  warning: { label: 'Warning', icon: 'alert', bgColor: 'bg-yellow-50', textColor: 'text-yellow-800' },
  error: { label: 'Error', icon: 'x', bgColor: 'bg-red-50', textColor: 'text-red-800' },
  transaction: { label: 'Transaction', icon: 'wallet', bgColor: 'bg-purple-50', textColor: 'text-purple-800' },
  loan: { label: 'Loan Update', icon: 'doc', bgColor: 'bg-indigo-50', textColor: 'text-indigo-800' },
  system: { label: 'System', icon: 'settings', bgColor: 'bg-gray-50', textColor: 'text-gray-800' },
};

// Notification templates
export const notificationTemplates = {
  welcomeUser: (name: string) => ({
    title: 'Welcome to DIPO',
    message: `Hello ${name}! Welcome to DIPO. Your account is now active and ready to use.`,
    type: 'info' as const,
  }),

  kycVerified: () => ({
    title: 'KYC Verification Approved',
    message: 'Your identity has been successfully verified. You can now access full platform features.',
    type: 'success' as const,
    actionUrl: '/dashboard/trust-score',
    actionLabel: 'View Trust Score',
  }),

  kycRejected: (reason: string) => ({
    title: 'KYC Verification Rejected',
    message: `Your KYC verification was rejected: ${reason}. Please resubmit your documents.`,
    type: 'error' as const,
    actionUrl: '/dashboard/kyc',
    actionLabel: 'Resubmit Documents',
  }),

  loanApplicationSubmitted: (amount: number) => ({
    title: 'Loan Application Submitted',
    message: `Your loan application for MWK ${amount.toLocaleString()} has been submitted for review.`,
    type: 'loan' as const,
    actionUrl: '/dashboard/loans',
    actionLabel: 'View Application',
  }),

  loanApplicationApproved: (amount: number) => ({
    title: 'Loan Application Approved',
    message: `Congratulations! Your loan application for MWK ${amount.toLocaleString()} has been approved.`,
    type: 'success' as const,
    actionUrl: '/dashboard/loans',
    actionLabel: 'View Loan Details',
  }),

  loanApplicationRejected: (reason: string) => ({
    title: 'Loan Application Rejected',
    message: `Unfortunately, your loan application was rejected. Reason: ${reason}`,
    type: 'error' as const,
    actionUrl: '/dashboard/loans',
    actionLabel: 'View Details',
  }),

  transactionReceived: (amount: number, sender: string) => ({
    title: 'Money Received',
    message: `You received MWK ${amount.toLocaleString()} from ${sender}`,
    type: 'transaction' as const,
    actionUrl: '/dashboard/wallet',
    actionLabel: 'View Transaction',
  }),

  transactionSent: (amount: number, recipient: string) => ({
    title: 'Money Sent',
    message: `You sent MWK ${amount.toLocaleString()} to ${recipient}`,
    type: 'transaction' as const,
    actionUrl: '/dashboard/wallet',
    actionLabel: 'View Transaction',
  }),

  savingsGoalCompleted: (goalName: string) => ({
    title: 'Savings Goal Completed',
    message: `Congratulations! You have completed your savings goal: ${goalName}`,
    type: 'success' as const,
    actionUrl: '/dashboard/savings',
    actionLabel: 'View Savings',
  }),

  trustScoreUpdated: (newScore: number) => ({
    title: 'Trust Score Updated',
    message: `Your trust score has been updated to ${newScore}`,
    type: 'info' as const,
    actionUrl: '/dashboard/trust-score',
    actionLabel: 'View Score Details',
  }),

  bioPayDeviceAdded: (deviceName: string) => ({
    title: 'BioPay Device Added',
    message: `Your device "${deviceName}" has been successfully registered for BioPay.`,
    type: 'success' as const,
    actionUrl: '/dashboard/biopay',
    actionLabel: 'Manage Devices',
  }),

  loanRepaymentDue: (amount: number, dueDate: string) => ({
    title: 'Loan Repayment Due',
    message: `Your loan repayment of MWK ${amount.toLocaleString()} is due on ${dueDate}`,
    type: 'warning' as const,
    actionUrl: '/dashboard/loans',
    actionLabel: 'Make Payment',
  }),

  staffInvited: (organizationName: string) => ({
    title: 'Staff Invitation',
    message: `You have been invited to join ${organizationName} as staff.`,
    type: 'info' as const,
    actionUrl: '/dashboard',
    actionLabel: 'Get Started',
  }),

  systemMaintenance: (startTime: string, endTime: string) => ({
    title: 'System Maintenance',
    message: `The platform will be under maintenance from ${startTime} to ${endTime}. Services may be unavailable.`,
    type: 'warning' as const,
  }),
};

// Helper function to create notification
export function createNotification(
  userId: string,
  template: ReturnType<typeof notificationTemplates[keyof typeof notificationTemplates]>
): Omit<Notification, 'id' | 'createdAt'> {
  return {
    userId,
    title: template.title,
    message: template.message,
    type: template.type,
    actionUrl: template.actionUrl,
    actionLabel: template.actionLabel,
    isRead: false,
  };
}

// Helper to format notification date
export function formatNotificationDate(date: Date): string {
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  
  return date.toLocaleDateString();
}
