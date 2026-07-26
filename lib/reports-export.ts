import { Timestamp } from 'firebase/firestore';

export interface ReportOptions {
  format: 'csv' | 'json' | 'pdf';
  dateRange?: {
    start: Date;
    end: Date;
  };
  filters?: Record<string, any>;
}

export interface ReportData {
  title: string;
  generatedDate: Date;
  data: any[];
  summary?: any;
}

// CSV Export
export function generateCSV(data: any[], headers?: string[]): string {
  if (!data || data.length === 0) return '';

  const keys = headers || Object.keys(data[0]);
  const csvContent = [
    keys.join(','),
    ...data.map(row =>
      keys.map(key => {
        const value = row[key];
        if (value === null || value === undefined) return '';
        if (typeof value === 'string' && value.includes(',')) {
          return `"${value}"`;
        }
        if (value instanceof Date) {
          return value.toISOString();
        }
        return value;
      }).join(',')
    ),
  ].join('\n');

  return csvContent;
}

// JSON Export
export function generateJSON(data: ReportData): string {
  return JSON.stringify(data, null, 2);
}

// PDF Generation helper (basic text format)
export function generatePDFContent(data: ReportData): string {
  let content = `REPORT: ${data.title}\n`;
  content += `Generated: ${data.generatedDate.toISOString()}\n`;
  content += `${'='.repeat(60)}\n\n`;

  if (data.summary) {
    content += 'SUMMARY\n';
    content += '-'.repeat(30) + '\n';
    Object.entries(data.summary).forEach(([key, value]) => {
      content += `${key}: ${value}\n`;
    });
    content += '\n';
  }

  content += 'DATA\n';
  content += '-'.repeat(30) + '\n';
  data.data.forEach((row, index) => {
    content += `\nRecord ${index + 1}:\n`;
    Object.entries(row).forEach(([key, value]) => {
      content += `  ${key}: ${value}\n`;
    });
  });

  return content;
}

// Download helper
export function downloadFile(
  content: string,
  filename: string,
  format: 'csv' | 'json' | 'pdf' | 'txt'
): void {
  const mimeTypes = {
    csv: 'text/csv',
    json: 'application/json',
    pdf: 'application/pdf',
    txt: 'text/plain',
  };

  const blob = new Blob([content], { type: mimeTypes[format] });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${filename}.${format}`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

// Report generators
export function generateCustomerReport(customers: any[]): ReportData {
  return {
    title: 'Customer Report',
    generatedDate: new Date(),
    data: customers.map(c => ({
      'DIPO ID': c.dipoId,
      'Full Name': c.fullName,
      Email: c.email,
      Phone: c.phone,
      'KYC Status': c.kycStatus,
      'Trust Score': c.trustScore,
      'Account Status': c.status,
      'Created Date': c.createdAt?.toDate?.().toLocaleDateString() || c.createdAt,
    })),
    summary: {
      'Total Customers': customers.length,
      'KYC Verified': customers.filter(c => c.kycStatus === 'verified').length,
      'Average Trust Score': Math.round(
        customers.reduce((sum, c) => sum + (c.trustScore || 0), 0) / customers.length
      ),
    },
  };
}

export function generateLoanReport(loans: any[]): ReportData {
  return {
    title: 'Loan Report',
    generatedDate: new Date(),
    data: loans.map(l => ({
      'Loan ID': l.id,
      'Customer': l.customerId,
      Amount: `MWK ${l.amount?.toLocaleString() || 0}`,
      'Interest Rate': `${l.interestRate}%`,
      Status: l.status,
      'Repayment Period': `${l.repaymentPeriod} months`,
      'Disbursed Date': l.disbursedDate?.toDate?.().toLocaleDateString() || l.disbursedDate,
      'Maturity Date': l.maturityDate?.toDate?.().toLocaleDateString() || l.maturityDate,
    })),
    summary: {
      'Total Loans': loans.length,
      'Active Loans': loans.filter(l => l.status === 'active').length,
      'Total Portfolio': `MWK ${loans.reduce((sum, l) => sum + (l.amount || 0), 0).toLocaleString()}`,
      'Average Loan': `MWK ${Math.round(loans.reduce((sum, l) => sum + (l.amount || 0), 0) / loans.length).toLocaleString()}`,
    },
  };
}

export function generateRepaymentReport(repayments: any[]): ReportData {
  const completed = repayments.filter(r => r.status === 'completed').length;
  const pending = repayments.filter(r => r.status === 'pending').length;
  const overdue = repayments.filter(r => r.status === 'overdue').length;

  return {
    title: 'Repayment Report',
    generatedDate: new Date(),
    data: repayments.map(r => ({
      'Loan ID': r.loanId,
      'Installment #': r.installmentNumber,
      'Due Date': r.dueDate?.toDate?.().toLocaleDateString() || r.dueDate,
      Amount: `MWK ${r.amount?.toLocaleString() || 0}`,
      'Paid Amount': `MWK ${r.paidAmount?.toLocaleString() || 0}`,
      Status: r.status,
      Principal: `MWK ${r.principalAmount?.toLocaleString() || 0}`,
      Interest: `MWK ${r.interestAmount?.toLocaleString() || 0}`,
    })),
    summary: {
      'Total Installments': repayments.length,
      Completed: completed,
      Pending: pending,
      Overdue: overdue,
      'Completion Rate': `${Math.round((completed / repayments.length) * 100)}%`,
      'Total Amount Due': `MWK ${repayments.reduce((sum, r) => sum + (r.amount || 0), 0).toLocaleString()}`,
      'Total Amount Paid': `MWK ${repayments.reduce((sum, r) => sum + (r.paidAmount || 0), 0).toLocaleString()}`,
    },
  };
}

export function generateSavingsReport(savingsGoals: any[]): ReportData {
  return {
    title: 'Savings Report',
    generatedDate: new Date(),
    data: savingsGoals.map(s => ({
      'Goal ID': s.id,
      Category: s.category,
      'Goal Amount': `MWK ${s.goalAmount?.toLocaleString() || 0}`,
      'Saved Amount': `MWK ${s.amountSaved?.toLocaleString() || 0}`,
      Progress: `${Math.round((s.amountSaved / s.goalAmount) * 100)}%`,
      Status: s.status,
      'Created Date': s.createdAt?.toDate?.().toLocaleDateString() || s.createdAt,
      'Target Date': s.targetDate?.toDate?.().toLocaleDateString() || s.targetDate,
    })),
    summary: {
      'Total Goals': savingsGoals.length,
      'Completed': savingsGoals.filter(s => s.status === 'completed').length,
      'Total Target': `MWK ${savingsGoals.reduce((sum, s) => sum + (s.goalAmount || 0), 0).toLocaleString()}`,
      'Total Saved': `MWK ${savingsGoals.reduce((sum, s) => sum + (s.amountSaved || 0), 0).toLocaleString()}`,
      'Average Progress': `${Math.round(savingsGoals.reduce((sum, s) => sum + (s.amountSaved / s.goalAmount), 0) / savingsGoals.length * 100)}%`,
    },
  };
}

export function generateTransactionReport(transactions: any[]): ReportData {
  return {
    title: 'Transaction Report',
    generatedDate: new Date(),
    data: transactions.map(t => ({
      'Ref Number': t.referenceNumber,
      Type: t.type,
      Amount: `MWK ${t.amount?.toLocaleString() || 0}`,
      Fee: `MWK ${t.fee?.toLocaleString() || 0}`,
      Status: t.status,
      Description: t.description,
      'Created Date': t.createdAt?.toDate?.().toLocaleDateString() || t.createdAt,
    })),
    summary: {
      'Total Transactions': transactions.length,
      'Completed': transactions.filter(t => t.status === 'completed').length,
      'Failed': transactions.filter(t => t.status === 'failed').length,
      'Total Volume': `MWK ${transactions.reduce((sum, t) => sum + (t.amount || 0), 0).toLocaleString()}`,
      'Total Fees': `MWK ${transactions.reduce((sum, t) => sum + (t.fee || 0), 0).toLocaleString()}`,
    },
  };
}

export function generateOrganizationReport(organizations: any[]): ReportData {
  return {
    title: 'Organization Report',
    generatedDate: new Date(),
    data: organizations.map(o => ({
      Name: o.name,
      Type: o.type,
      'Registration #': o.registrationNumber,
      Email: o.email,
      Phone: o.phone,
      District: o.district,
      Status: o.status,
      'Created Date': o.createdAt?.toDate?.().toLocaleDateString() || o.createdAt,
    })),
    summary: {
      'Total Organizations': organizations.length,
      'Active': organizations.filter(o => o.status === 'active').length,
      'Suspended': organizations.filter(o => o.status === 'suspended').length,
    },
  };
}
