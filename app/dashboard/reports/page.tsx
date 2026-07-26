'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/lib/auth-context';
import { useRouter } from 'next/navigation';
import { db } from '@/lib/firebase';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { FileText, Download, Calendar, Filter } from 'lucide-react';
import { toast } from 'sonner';
import {
  generateCustomerReport,
  generateLoanReport,
  generateRepaymentReport,
  generateSavingsReport,
  generateTransactionReport,
  generateOrganizationReport,
  generateCSV,
  generateJSON,
  generatePDFContent,
  downloadFile,
} from '@/lib/reports-export';

export default function ReportsPage() {
  const { userProfile, user } = useAuth();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [reportType, setReportType] = useState<'customers' | 'loans' | 'repayments' | 'savings' | 'transactions' | 'organizations'>('customers');
  const [format, setFormat] = useState<'csv' | 'json' | 'pdf'>('csv');
  const [dateRange, setDateRange] = useState({
    start: new Date(new Date().getTime() - 30 * 24 * 60 * 60 * 1000),
    end: new Date(),
  });

  const reportTypes = [
    { value: 'customers', label: 'Customers', description: 'Customer list with KYC status and trust scores' },
    { value: 'loans', label: 'Loans', description: 'Active and completed loans portfolio' },
    { value: 'repayments', label: 'Repayments', description: 'Repayment schedule and status' },
    { value: 'savings', label: 'Savings', description: 'Savings goals and progress' },
    { value: 'transactions', label: 'Transactions', description: 'Wallet and payment transactions' },
    { value: 'organizations', label: 'Organizations', description: 'Organization management data' },
  ];

  const generateReport = async () => {
    if (!user) {
      toast.error('Not authenticated');
      return;
    }

    setLoading(true);
    try {
      let data: any = [];
      let reportData: any;

      switch (reportType) {
        case 'customers':
          const customersSnap = await getDocs(collection(db, 'users'));
          data = customersSnap.docs.map(doc => doc.data());
          reportData = generateCustomerReport(data);
          break;

        case 'loans':
          const loansSnap = await getDocs(collection(db, 'loans'));
          data = loansSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
          reportData = generateLoanReport(data);
          break;

        case 'repayments':
          const repaymentSnap = await getDocs(collection(db, 'repayment_schedules'));
          data = repaymentSnap.docs.map(doc => doc.data());
          reportData = generateRepaymentReport(data);
          break;

        case 'savings':
          const savingsSnap = await getDocs(collection(db, 'savings_goals'));
          data = savingsSnap.docs.map(doc => doc.data());
          reportData = generateSavingsReport(data);
          break;

        case 'transactions':
          const transactionSnap = await getDocs(collection(db, 'transactions'));
          data = transactionSnap.docs.map(doc => doc.data());
          reportData = generateTransactionReport(data);
          break;

        case 'organizations':
          const orgsSnap = await getDocs(collection(db, 'organizations'));
          data = orgsSnap.docs.map(doc => doc.data());
          reportData = generateOrganizationReport(data);
          break;
      }

      // Generate and download file
      let content = '';
      let filename = `${reportType}-report-${new Date().getTime()}`;

      if (format === 'csv') {
        content = generateCSV(reportData.data);
      } else if (format === 'json') {
        content = generateJSON(reportData);
      } else {
        content = generatePDFContent(reportData);
      }

      downloadFile(content, filename, format === 'pdf' ? 'txt' : format);
      toast.success(`${reportType} report exported successfully!`);
    } catch (error) {
      console.error('Error generating report:', error);
      toast.error('Failed to generate report');
    } finally {
      setLoading(false);
    }
  };

  if (!userProfile || (userProfile.role !== 'admin' && userProfile.role !== 'loan_officer')) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">Only admins and loan officers can access reports.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Reports & Export</h1>
        <p className="text-muted-foreground">Generate and export business data reports</p>
      </div>

      {/* Report Configuration */}
      <div className="bg-white rounded-lg border border-gray-200 p-6 space-y-6">
        {/* Report Type Selection */}
        <div>
          <h2 className="text-lg font-semibold mb-4">Select Report Type</h2>
          <div className="grid md:grid-cols-2 gap-4">
            {reportTypes.map(type => (
              <button
                key={type.value}
                onClick={() => setReportType(type.value as any)}
                className={`p-4 rounded-lg border-2 transition-all text-left ${
                  reportType === type.value
                    ? 'border-blue-600 bg-blue-50'
                    : 'border-gray-200 bg-white hover:border-gray-300'
                }`}
              >
                <h3 className="font-semibold text-sm">{type.label}</h3>
                <p className="text-xs text-muted-foreground mt-1">{type.description}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Export Format */}
        <div>
          <h2 className="text-lg font-semibold mb-4">Export Format</h2>
          <div className="flex gap-4">
            {(['csv', 'json', 'pdf'] as const).map(fmt => (
              <button
                key={fmt}
                onClick={() => setFormat(fmt)}
                className={`px-6 py-3 rounded-lg font-medium transition-colors ${
                  format === fmt
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {fmt.toUpperCase()}
              </button>
            ))}
          </div>
        </div>

        {/* Date Range */}
        <div>
          <h2 className="text-lg font-semibold mb-4">Date Range (Optional)</h2>
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Start Date</label>
              <input
                type="date"
                value={dateRange.start.toISOString().split('T')[0]}
                onChange={(e) => setDateRange({
                  ...dateRange,
                  start: new Date(e.target.value),
                })}
                className="input w-full"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">End Date</label>
              <input
                type="date"
                value={dateRange.end.toISOString().split('T')[0]}
                onChange={(e) => setDateRange({
                  ...dateRange,
                  end: new Date(e.target.value),
                })}
                className="input w-full"
              />
            </div>
          </div>
        </div>

        {/* Generate Button */}
        <button
          onClick={generateReport}
          disabled={loading}
          className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
        >
          <Download className="w-5 h-5" />
          {loading ? 'Generating Report...' : 'Generate & Download Report'}
        </button>
      </div>

      {/* Quick Reports */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h2 className="text-lg font-semibold mb-4">Quick Report Templates</h2>
        <div className="space-y-2">
          <p className="text-sm text-muted-foreground">Pre-configured reports for common use cases:</p>
          <div className="grid md:grid-cols-2 gap-3 mt-4">
            <div className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer transition">
              <h3 className="font-medium text-sm">Daily Transactions</h3>
              <p className="text-xs text-muted-foreground mt-1">All transactions from today</p>
            </div>
            <div className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer transition">
              <h3 className="font-medium text-sm">Monthly Performance</h3>
              <p className="text-xs text-muted-foreground mt-1">This month's loan and repayment stats</p>
            </div>
            <div className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer transition">
              <h3 className="font-medium text-sm">KYC Pending</h3>
              <p className="text-xs text-muted-foreground mt-1">All customers awaiting KYC verification</p>
            </div>
            <div className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer transition">
              <h3 className="font-medium text-sm">Portfolio At Risk</h3>
              <p className="text-xs text-muted-foreground mt-1">Overdue and at-risk loans</p>
            </div>
          </div>
        </div>
      </div>

      {/* Info Box */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h3 className="font-semibold text-blue-900 mb-2">Export Information</h3>
        <ul className="text-sm text-blue-800 space-y-1">
          <li>- CSV: Universal spreadsheet format, compatible with Excel</li>
          <li>- JSON: Raw data format for system integration</li>
          <li>- PDF: Formatted document for printing and archiving</li>
          <li>- Reports are generated from current database data</li>
        </ul>
      </div>
    </div>
  );
}
