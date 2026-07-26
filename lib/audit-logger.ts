import { Timestamp } from 'firebase/firestore';

export type AuditAction =
  | 'user_signup'
  | 'user_login'
  | 'user_logout'
  | 'password_change'
  | 'profile_update'
  | 'kyc_submitted'
  | 'kyc_approved'
  | 'kyc_rejected'
  | 'wallet_created'
  | 'wallet_transfer'
  | 'wallet_deposit'
  | 'wallet_withdrawal'
  | 'loan_application_submitted'
  | 'loan_application_approved'
  | 'loan_application_rejected'
  | 'loan_disbursed'
  | 'loan_repayment'
  | 'savings_goal_created'
  | 'savings_goal_updated'
  | 'savings_group_created'
  | 'savings_group_joined'
  | 'savings_contribution'
  | 'biopay_device_added'
  | 'biopay_device_removed'
  | 'biopay_transaction'
  | 'notification_sent'
  | 'staff_added'
  | 'staff_updated'
  | 'staff_suspended'
  | 'organization_created'
  | 'organization_updated'
  | 'organization_suspended'
  | 'trust_score_calculated'
  | 'report_generated'
  | 'admin_action'
  | 'error_occurred'
  | 'security_alert';

export interface AuditLog {
  id: string;
  userId: string;
  username?: string;
  action: AuditAction;
  resource: string;
  resourceId: string;
  description: string;
  status: 'success' | 'failure' | 'warning';
  ipAddress?: string;
  userAgent?: string;
  changes?: {
    before?: Record<string, any>;
    after?: Record<string, any>;
  };
  errorMessage?: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  timestamp: Date;
  metadata?: Record<string, any>;
}

export class AuditLogger {
  static readonly ACTIONS = {
    USER: {
      SIGNUP: 'user_signup',
      LOGIN: 'user_login',
      LOGOUT: 'user_logout',
      PASSWORD_CHANGE: 'password_change',
      PROFILE_UPDATE: 'profile_update',
    },
    KYC: {
      SUBMITTED: 'kyc_submitted',
      APPROVED: 'kyc_approved',
      REJECTED: 'kyc_rejected',
    },
    WALLET: {
      CREATED: 'wallet_created',
      TRANSFER: 'wallet_transfer',
      DEPOSIT: 'wallet_deposit',
      WITHDRAWAL: 'wallet_withdrawal',
    },
    LOAN: {
      APPLICATION_SUBMITTED: 'loan_application_submitted',
      APPLICATION_APPROVED: 'loan_application_approved',
      APPLICATION_REJECTED: 'loan_application_rejected',
      DISBURSED: 'loan_disbursed',
      REPAYMENT: 'loan_repayment',
    },
    SAVINGS: {
      GOAL_CREATED: 'savings_goal_created',
      GOAL_UPDATED: 'savings_goal_updated',
      GROUP_CREATED: 'savings_group_created',
      GROUP_JOINED: 'savings_group_joined',
      CONTRIBUTION: 'savings_contribution',
    },
    BIOPAY: {
      DEVICE_ADDED: 'biopay_device_added',
      DEVICE_REMOVED: 'biopay_device_removed',
      TRANSACTION: 'biopay_transaction',
    },
    ADMIN: {
      STAFF_ADDED: 'staff_added',
      STAFF_UPDATED: 'staff_updated',
      STAFF_SUSPENDED: 'staff_suspended',
      ORGANIZATION_CREATED: 'organization_created',
      ORGANIZATION_UPDATED: 'organization_updated',
      ORGANIZATION_SUSPENDED: 'organization_suspended',
      REPORT_GENERATED: 'report_generated',
      ACTION: 'admin_action',
    },
    SYSTEM: {
      TRUST_SCORE_CALCULATED: 'trust_score_calculated',
      NOTIFICATION_SENT: 'notification_sent',
      ERROR_OCCURRED: 'error_occurred',
      SECURITY_ALERT: 'security_alert',
    },
  };

  static getSeverity(action: AuditAction): AuditLog['severity'] {
    const criticalActions = [
      'kyc_approved',
      'kyc_rejected',
      'loan_application_approved',
      'loan_application_rejected',
      'staff_suspended',
      'organization_suspended',
      'security_alert',
    ];

    const highActions = [
      'wallet_transfer',
      'wallet_withdrawal',
      'loan_disbursed',
      'loan_repayment',
      'password_change',
      'biopay_device_added',
      'staff_added',
      'admin_action',
    ];

    if (criticalActions.includes(action)) return 'critical';
    if (highActions.includes(action)) return 'high';
    if (action.includes('error')) return 'high';
    return 'low';
  }

  static buildLog(
    userId: string,
    action: AuditAction,
    resource: string,
    resourceId: string,
    description: string,
    status: 'success' | 'failure' | 'warning' = 'success',
    metadata?: Record<string, any>
  ): Omit<AuditLog, 'id'> {
    return {
      userId,
      action,
      resource,
      resourceId,
      description,
      status,
      severity: this.getSeverity(action),
      timestamp: new Date(),
      userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : undefined,
      metadata,
    };
  }

  static buildWalletTransferLog(
    userId: string,
    amount: number,
    recipientId: string,
    transactionId: string,
    status: 'success' | 'failure' = 'success'
  ): Omit<AuditLog, 'id'> {
    return this.buildLog(
      userId,
      'wallet_transfer',
      'wallet',
      transactionId,
      `Transferred MWK ${amount.toLocaleString()} to recipient ${recipientId}`,
      status,
      { amount, recipientId, transactionId }
    );
  }

  static buildLoanApplicationLog(
    userId: string,
    loanId: string,
    amount: number,
    status: 'submitted' | 'approved' | 'rejected',
    reason?: string
  ): Omit<AuditLog, 'id'> {
    const actions: Record<string, AuditAction> = {
      submitted: 'loan_application_submitted',
      approved: 'loan_application_approved',
      rejected: 'loan_application_rejected',
    };

    let description = `Loan application ${status}`;
    if (status === 'submitted') {
      description = `Loan application submitted for MWK ${amount.toLocaleString()}`;
    } else if (status === 'approved') {
      description = `Loan application of MWK ${amount.toLocaleString()} approved`;
    } else if (status === 'rejected' && reason) {
      description = `Loan application rejected: ${reason}`;
    }

    return this.buildLog(
      userId,
      actions[status],
      'loan_application',
      loanId,
      description,
      'success',
      { loanId, amount, status, reason }
    );
  }

  static buildKYCLog(
    userId: string,
    kycId: string,
    action: 'submitted' | 'approved' | 'rejected',
    reason?: string
  ): Omit<AuditLog, 'id'> {
    const actions: Record<string, AuditAction> = {
      submitted: 'kyc_submitted',
      approved: 'kyc_approved',
      rejected: 'kyc_rejected',
    };

    let description = `KYC ${action}`;
    if (action === 'rejected' && reason) {
      description = `KYC rejected: ${reason}`;
    }

    return this.buildLog(
      userId,
      actions[action],
      'kyc_document',
      kycId,
      description,
      'success',
      { kycId, action, reason }
    );
  }

  static buildRepaymentLog(
    userId: string,
    loanId: string,
    amount: number,
    repaymentId: string
  ): Omit<AuditLog, 'id'> {
    return this.buildLog(
      userId,
      'loan_repayment',
      'loan',
      loanId,
      `Loan repayment of MWK ${amount.toLocaleString()} processed`,
      'success',
      { loanId, amount, repaymentId }
    );
  }

  static buildAdminLog(
    userId: string,
    action: AuditAction,
    resource: string,
    resourceId: string,
    description: string,
    changes?: { before?: Record<string, any>; after?: Record<string, any> }
  ): Omit<AuditLog, 'id'> {
    const log = this.buildLog(userId, action, resource, resourceId, description, 'success');
    if (changes) {
      log.changes = changes;
    }
    return log;
  }

  static buildSecurityAlert(
    userId: string,
    alertType: string,
    description: string,
    metadata?: Record<string, any>
  ): Omit<AuditLog, 'id'> {
    return this.buildLog(
      userId,
      'security_alert',
      'security',
      alertType,
      description,
      'warning',
      metadata
    );
  }

  static buildErrorLog(
    userId: string,
    action: AuditAction,
    resource: string,
    resourceId: string,
    errorMessage: string,
    metadata?: Record<string, any>
  ): Omit<AuditLog, 'id'> {
    const log = this.buildLog(
      userId,
      action,
      resource,
      resourceId,
      `Error: ${errorMessage}`,
      'failure',
      metadata
    );
    log.errorMessage = errorMessage;
    return log;
  }
}

// Firebase helper to save audit log
export async function saveAuditLog(
  db: any,
  log: Omit<AuditLog, 'id'>
): Promise<string> {
  const { collection, addDoc, Timestamp } = await import('firebase/firestore');
  const docRef = await addDoc(collection(db, 'audit_logs'), {
    ...log,
    timestamp: Timestamp.fromDate(log.timestamp),
  });
  return docRef.id;
}

// Query audit logs
export async function getAuditLogs(
  db: any,
  filters: {
    userId?: string;
    action?: AuditAction;
    resource?: string;
    severity?: AuditLog['severity'];
    startDate?: Date;
    endDate?: Date;
    limit?: number;
  } = {}
) {
  const {
    collection,
    query,
    where,
    orderBy,
    limit,
    getDocs,
    Timestamp,
  } = await import('firebase/firestore');

  let q = query(collection(db, 'audit_logs'));
  const constraints: any[] = [];

  if (filters.userId) {
    constraints.push(where('userId', '==', filters.userId));
  }
  if (filters.action) {
    constraints.push(where('action', '==', filters.action));
  }
  if (filters.resource) {
    constraints.push(where('resource', '==', filters.resource));
  }
  if (filters.severity) {
    constraints.push(where('severity', '==', filters.severity));
  }

  constraints.push(orderBy('timestamp', 'desc'));
  if (filters.limit) {
    constraints.push(limit(filters.limit));
  }

  if (constraints.length > 0) {
    q = query(collection(db, 'audit_logs'), ...constraints);
  }

  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
    timestamp: doc.data().timestamp?.toDate?.(),
  })) as AuditLog[];
}
