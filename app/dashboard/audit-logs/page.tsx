'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { useRouter } from 'next/navigation';
import { db } from '@/lib/firebase';
import { collection, query, where, orderBy, getDocs, Timestamp } from 'firebase/firestore';
import { FileText, AlertCircle, CheckCircle, XCircle, Filter } from 'lucide-react';
import { toast } from 'sonner';
import type { AuditLog } from '@/lib/audit-logger';

export default function AuditLogsPage() {
  const { userProfile, user } = useAuth();
  const router = useRouter();
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterAction, setFilterAction] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterSeverity, setFilterSeverity] = useState<string>('all');

  const adminRoles = ['admin'];

  useEffect(() => {
    if (!userProfile || !adminRoles.includes(userProfile.role)) {
      router.push('/dashboard');
      return;
    }
    loadAuditLogs();
  }, [userProfile, router, filterAction, filterStatus, filterSeverity]);

  const loadAuditLogs = async () => {
    setLoading(true);
    try {
      let q = query(collection(db, 'audit_logs'), orderBy('timestamp', 'desc'));

      // Build query constraints
      const constraints: any[] = [orderBy('timestamp', 'desc')];

      if (filterAction !== 'all') {
        constraints.splice(0, 0, where('action', '==', filterAction));
      }
      if (filterStatus !== 'all') {
        constraints.splice(0, 0, where('status', '==', filterStatus));
      }
      if (filterSeverity !== 'all') {
        constraints.splice(0, 0, where('severity', '==', filterSeverity));
      }

      if (constraints.length > 1) {
        q = query(collection(db, 'audit_logs'), ...constraints);
      }

      const snapshot = await getDocs(q);
      const logsList: AuditLog[] = [];

      snapshot.forEach((doc) => {
        const data = doc.data();
        logsList.push({
          id: doc.id,
          userId: data.userId,
          username: data.username,
          action: data.action,
          resource: data.resource,
          resourceId: data.resourceId,
          description: data.description,
          status: data.status,
          severity: data.severity,
          timestamp: data.timestamp?.toDate() || new Date(),
          ipAddress: data.ipAddress,
          userAgent: data.userAgent,
          changes: data.changes,
          errorMessage: data.errorMessage,
          metadata: data.metadata,
        } as AuditLog);
      });

      setLogs(logsList);
    } catch (error) {
      console.error('Error loading audit logs:', error);
      toast.error('Failed to load audit logs');
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'success':
        return <CheckCircle className="w-4 h-4 text-green-600" />;
      case 'failure':
        return <XCircle className="w-4 h-4 text-red-600" />;
      case 'warning':
        return <AlertCircle className="w-4 h-4 text-yellow-600" />;
      default:
        return null;
    }
  };

  const getSeverityBadgeColor = (severity: string) => {
    switch (severity) {
      case 'critical':
        return 'bg-red-100 text-red-700';
      case 'high':
        return 'bg-orange-100 text-orange-700';
      case 'medium':
        return 'bg-yellow-100 text-yellow-700';
      case 'low':
        return 'bg-green-100 text-green-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin inline-block w-8 h-8 border-4 border-gray-300 border-t-blue-600 rounded-full"></div>
          <p className="mt-4 text-muted-foreground">Loading audit logs...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Audit Logs</h1>
        <p className="text-muted-foreground mt-1">System-wide activity and compliance tracking</p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg border p-4 space-y-4">
        <div className="flex items-center gap-2 mb-4">
          <Filter className="w-5 h-5" />
          <h3 className="font-semibold">Filters</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium mb-2">Action</label>
            <select
              value={filterAction}
              onChange={(e) => setFilterAction(e.target.value)}
              className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Actions</option>
              <option value="wallet_transfer">Wallet Transfer</option>
              <option value="loan_application_submitted">Loan Application</option>
              <option value="loan_repayment">Loan Repayment</option>
              <option value="kyc_submitted">KYC Submitted</option>
              <option value="kyc_approved">KYC Approved</option>
              <option value="kyc_rejected">KYC Rejected</option>
              <option value="admin_action">Admin Action</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Status</label>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Status</option>
              <option value="success">Success</option>
              <option value="failure">Failure</option>
              <option value="warning">Warning</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Severity</label>
            <select
              value={filterSeverity}
              onChange={(e) => setFilterSeverity(e.target.value)}
              className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Severity</option>
              <option value="critical">Critical</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </div>
        </div>
      </div>

      {/* Logs Table */}
      <div className="bg-white rounded-lg border overflow-hidden">
        {logs.length === 0 ? (
          <div className="p-12 text-center">
            <FileText className="w-12 h-12 text-gray-400 mx-auto mb-3" />
            <p className="text-lg font-medium text-gray-800">No audit logs found</p>
            <p className="text-sm text-gray-600 mt-1">Adjust your filters to see more results</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Time</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">User</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Action</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Resource</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Description</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Severity</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {logs.map((log) => (
                  <tr key={log.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-3 text-sm text-gray-700">
                      {new Date(log.timestamp).toLocaleString()}
                    </td>
                    <td className="px-6 py-3 text-sm text-gray-700">{log.userId.substring(0, 8)}</td>
                    <td className="px-6 py-3 text-sm font-medium text-gray-800">{log.action}</td>
                    <td className="px-6 py-3 text-sm text-gray-600">{log.resource}</td>
                    <td className="px-6 py-3 text-sm text-gray-600 max-w-xs truncate">{log.description}</td>
                    <td className="px-6 py-3">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getSeverityBadgeColor(log.severity)}`}>
                        {log.severity}
                      </span>
                    </td>
                    <td className="px-6 py-3">
                      <div className="flex items-center gap-2">
                        {getStatusIcon(log.status)}
                        <span className="text-sm text-gray-700 capitalize">{log.status}</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
