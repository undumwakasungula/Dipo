'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/lib/auth-context';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Users, Plus, Trash2, Edit, Lock, Shield, AlertCircle, Search } from 'lucide-react';
import { db, auth } from '@/lib/firebase';
import { collection, query, where, getDocs, setDoc, updateDoc, deleteDoc, doc, Timestamp } from 'firebase/firestore';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { UserProfile } from '@/lib/auth-context';
import { getStatusDisplay, suspensionReasons, validateStatusChange, accountStatuses } from '@/lib/account-management';

const staffRoles = [
  { value: 'loan_officer', label: 'Loan Officer' },
  { value: 'field_agent', label: 'Field Agent' },
  { value: 'customer_support', label: 'Customer Support' },
  { value: 'auditor', label: 'Auditor' },
];

export default function StaffPage() {
  const { userProfile, user } = useAuth();
  const router = useRouter();
  const [staff, setStaff] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [organizationId, setOrganizationId] = useState<string>('');
  const [organizationOptions, setOrganizationOptions] = useState<Array<{ id: string; name: string }>>([]);
  const [selectedStaff, setSelectedStaff] = useState<UserProfile | null>(null);
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [newStatus, setNewStatus] = useState<'active' | 'suspended' | 'inactive' | 'locked'>('active');
  const [statusReason, setStatusReason] = useState('');

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    role: 'loan_officer',
    jobTitle: '',
    department: '',
  });

  useEffect(() => {
    if (!userProfile || userProfile.role !== 'admin') {
      router.push('/dashboard');
      return;
    }
    loadStaff();
  }, [user, userProfile, router]);

  const loadStaff = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const orgSnapshot = await getDocs(collection(db, 'organizations'));
      const organizations = orgSnapshot.docs.map((doc) => ({
        id: doc.id,
        name: doc.data().name || 'Unnamed Organization',
      }));
      setOrganizationOptions(organizations);

      let activeOrgId = organizationId || '';
      const userOwnedOrg = organizations.find((org) => org.id === organizationId);
      const userManagedOrg = organizations.find((org) => org.id === organizationId) || organizations.find((org) => org.id === user.uid);

      if (!activeOrgId) {
        const adminOrg = organizations.find((org) => org.id === user.uid);
        const fallbackOrg = adminOrg || organizations[0];
        activeOrgId = fallbackOrg?.id || '';
      }

      if (!activeOrgId) {
        setStaff([]);
        setOrganizationId('');
        setLoading(false);
        return;
      }

      setOrganizationId(activeOrgId);

      const staffQuery = query(
        collection(db, 'users'),
        where('organizationId', '==', activeOrgId),
        where('role', 'in', ['loan_officer', 'field_agent', 'customer_support', 'auditor'])
      );
      const staffSnapshot = await getDocs(staffQuery);
      const staffList = staffSnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate() || new Date(),
        updatedAt: doc.data().updatedAt?.toDate() || new Date(),
      } as UserProfile));

      setStaff(staffList);
    } catch (error) {
      console.error('Error loading staff:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddStaff = async () => {
    if (!formData.fullName.trim() || !formData.email.trim() || !formData.password.trim()) {
      toast.error('Please fill in all required fields');
      return;
    }

    if (formData.password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }

    const activeOrgId = organizationId || '';
    if (!activeOrgId) {
      toast.error('Please select an organization before adding staff');
      return;
    }

    setIsSaving(true);
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, formData.email, formData.password);
      const staffUserId = userCredential.user.uid;

      await setDoc(doc(db, 'users', staffUserId), {
        id: staffUserId,
        email: formData.email,
        fullName: formData.fullName,
        role: formData.role,
        organizationId: activeOrgId,
        jobTitle: formData.jobTitle,
        department: formData.department,
        status: 'active',
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
      });

      toast.success(`${formData.fullName} added as ${formData.role.replace('_', ' ')}`);
      setFormData({
        fullName: '',
        email: '',
        password: '',
        role: 'loan_officer',
        jobTitle: '',
        department: '',
      });
      setShowAddForm(false);
      loadStaff();
    } catch (error: any) {
      if (error.code === 'auth/email-already-in-use') {
        toast.error('Email is already in use');
      } else {
        toast.error(error.message || 'Failed to add staff');
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleRemoveStaff = async (staffId: string) => {
    if (!confirm('Are you sure you want to remove this staff member?')) return;

    try {
      await deleteDoc(doc(db, 'users', staffId));
      toast.success('Staff member removed');
      loadStaff();
    } catch (error: any) {
      toast.error(error.message || 'Failed to remove staff');
    }
  };

  const handleChangeStatus = async () => {
    if (!selectedStaff) return;

    const validation = validateStatusChange(
      (selectedStaff.status as any) || 'active',
      newStatus,
      statusReason
    );

    if (!validation.valid) {
      validation.errors.forEach(err => toast.error(err));
      return;
    }

    setIsSaving(true);
    try {
      await updateDoc(doc(db, 'users', selectedStaff.id), {
        status: newStatus,
        statusReason: statusReason,
        statusChangedAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
      });

      toast.success(`Staff member status changed to ${newStatus}`);
      setShowStatusModal(false);
      setSelectedStaff(null);
      setNewStatus('active');
      setStatusReason('');
      loadStaff();
    } catch (error: any) {
      toast.error(error.message || 'Failed to update staff status');
    } finally {
      setIsSaving(false);
    }
  };

  const filteredStaff = staff.filter(s =>
    s.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="animate-spin inline-block w-8 h-8 border-4 border-gray-300 border-t-blue-600 rounded-full"></div>
        <p className="mt-4 text-muted-foreground">Loading staff...</p>
      </div>
    );
  }

  if (userProfile?.role !== 'admin') {
    return (
      <div className="text-center py-12">
        <AlertCircle className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
        <p className="text-muted-foreground">Only admins can manage staff.</p>
      </div>
    );
  }

  if (!organizationId) {
    return (
      <div className="text-center py-12">
        <AlertCircle className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
        <p className="text-muted-foreground">Please set up an organization first.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Staff Management</h1>
        <p className="text-muted-foreground">Add and manage your organization staff</p>
      </div>

      {/* Add Staff Form */}
      {showAddForm && (
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h2 className="text-lg font-semibold mb-4">Add New Staff Member</h2>
          <div className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">Full Name</label>
                <input
                  type="text"
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  className="input w-full"
                  placeholder="James Phiri"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Email</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="input w-full"
                  placeholder="youremail@domain.com"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Password</label>
                <input
                  type="password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="input w-full"
                  placeholder="••••••"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Organization</label>
                <select
                  value={organizationId}
                  onChange={(e) => setOrganizationId(e.target.value)}
                  className="input w-full"
                >
                  <option value="">Select organization</option>
                  {organizationOptions.map((org) => (
                    <option key={org.id} value={org.id}>{org.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Role</label>
                <select
                  value={formData.role}
                  onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                  className="input w-full"
                >
                  {staffRoles.map(r => (
                    <option key={r.value} value={r.value}>{r.label}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Job Title</label>
                <input
                  type="text"
                  value={formData.jobTitle}
                  onChange={(e) => setFormData({ ...formData, jobTitle: e.target.value })}
                  className="input w-full"
                  placeholder="Senior Loan Officer"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Department</label>
                <input
                  type="text"
                  value={formData.department}
                  onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                  className="input w-full"
                  placeholder="Lending"
                />
              </div>
            </div>

            <div className="flex gap-2">
              <button
                onClick={handleAddStaff}
                disabled={isSaving}
                className="flex-1 button-primary"
              >
                {isSaving ? 'Adding...' : 'Add Staff'}
              </button>
              <button
                onClick={() => setShowAddForm(false)}
                className="flex-1 button-secondary"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Staff List */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-semibold">Staff Members ({staff.length})</h2>
          {!showAddForm && (
            <button
              onClick={() => setShowAddForm(true)}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition"
            >
              <Plus className="w-4 h-4" />
              Add Staff
            </button>
          )}
        </div>

        {/* Search */}
        <div className="mb-4 relative">
          <Search className="w-4 h-4 absolute left-3 top-3 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search by name or email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="input w-full pl-10"
          />
        </div>

        {filteredStaff.length === 0 ? (
          <div className="text-center py-8">
            <Users className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
            <p className="text-muted-foreground">
              {staff.length === 0 ? 'No staff members yet' : 'No staff members match your search'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 font-semibold text-sm">Name</th>
                  <th className="text-left py-3 px-4 font-semibold text-sm">Email</th>
                  <th className="text-left py-3 px-4 font-semibold text-sm">Role</th>
                  <th className="text-left py-3 px-4 font-semibold text-sm">Job Title</th>
                  <th className="text-left py-3 px-4 font-semibold text-sm">Status</th>
                  <th className="text-left py-3 px-4 font-semibold text-sm">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredStaff.map(s => (
                  <tr key={s.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-3 px-4 font-medium">{s.fullName}</td>
                    <td className="py-3 px-4 text-sm text-muted-foreground">{s.email}</td>
                    <td className="py-3 px-4 text-sm capitalize">{s.role.replace('_', ' ')}</td>
                    <td className="py-3 px-4 text-sm">{s.jobTitle || '—'}</td>
                    <td className="py-3 px-4">
                      {(() => {
                        const display = getStatusDisplay((s.status as any) || 'active');
                        return (
                          <span className={`text-xs px-3 py-1 rounded-full font-medium ${display.color}`}>
                            {display.label}
                          </span>
                        );
                      })()}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => {
                            setSelectedStaff(s);
                            setNewStatus('suspended');
                            setShowStatusModal(true);
                          }}
                          className="p-2 text-yellow-600 hover:bg-yellow-50 rounded transition"
                          title="Manage status"
                        >
                          <Shield className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleRemoveStaff(s.id)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded transition"
                          title="Remove"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Status Change Modal */}
      {showStatusModal && selectedStaff && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full p-6 space-y-4">
            <h2 className="text-lg font-semibold">Change Account Status</h2>
            <p className="text-sm text-muted-foreground">{selectedStaff.fullName}</p>

            {/* Current Status */}
            <div>
              <p className="text-sm font-medium text-muted-foreground mb-2">Current Status</p>
              <div className="p-3 bg-gray-50 rounded text-sm">
                {(() => {
                  const display = getStatusDisplay((selectedStaff.status as any) || 'active');
                  return (
                    <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${display.color}`}>
                      {display.label}
                    </span>
                  );
                })()}
              </div>
            </div>

            {/* New Status */}
            <div>
              <label className="block text-sm font-medium mb-2">New Status</label>
              <select
                value={newStatus}
                onChange={(e) => setNewStatus(e.target.value as any)}
                className="input w-full"
              >
                {accountStatuses.map(status => (
                  <option key={status.value} value={status.value}>
                    {status.label} - {status.description}
                  </option>
                ))}
              </select>
            </div>

            {/* Reason */}
            {newStatus !== 'active' && (
              <div>
                <label className="block text-sm font-medium mb-2">Reason</label>
                <select
                  value={statusReason}
                  onChange={(e) => setStatusReason(e.target.value)}
                  className="input w-full"
                >
                  <option value="">Select a reason...</option>
                  {suspensionReasons.map(reason => (
                    <option key={reason.value} value={reason.value}>
                      {reason.label}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Actions */}
            <div className="flex gap-2 pt-4">
              <button
                onClick={handleChangeStatus}
                disabled={isSaving}
                className="flex-1 button-primary"
              >
                {isSaving ? 'Updating...' : 'Update Status'}
              </button>
              <button
                onClick={() => {
                  setShowStatusModal(false);
                  setSelectedStaff(null);
                  setNewStatus('active');
                  setStatusReason('');
                }}
                className="flex-1 button-secondary"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
