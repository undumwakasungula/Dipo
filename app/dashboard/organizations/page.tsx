'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/lib/auth-context';
import { getOrganizations, createOrganization, updateOrganization, deleteOrganization, uploadOrgLogo } from '@/lib/organization-management';
import { toast } from 'sonner';
import { Plus, Edit, Trash2, Building2, Upload } from 'lucide-react';

export default function OrganizationsPage() {
  const { userProfile } = useAuth();
  const [orgs, setOrgs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    email: '',
    phone: '',
    address: '',
    registrationNumber: '',
    type: 'mfo' as const,
    status: 'active' as const,
  });
  const [logoFile, setLogoFile] = useState<File | null>(null);

  useEffect(() => {
    loadOrganizations();
  }, []);

  const loadOrganizations = async () => {
    try {
      const data = await getOrganizations();
      setOrgs(data);
    } catch (error) {
      toast.error('Failed to load organizations');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userProfile?.id) return;

    try {
      let logoUrl: string | undefined;
      if (logoFile) {
        logoUrl = await uploadOrgLogo(editingId || 'new', logoFile);
      }

      if (editingId) {
        await updateOrganization(editingId, { ...formData, ...(logoUrl && { logo: logoUrl }) });
        toast.success('Organization updated');
      } else {
        await createOrganization({
          ...formData,
          createdBy: userProfile.id,
          ...(logoUrl && { logo: logoUrl }),
        });
        toast.success('Organization created');
      }

      setShowForm(false);
      setEditingId(null);
      setLogoFile(null);
      resetForm();
      loadOrganizations();
    } catch (error: any) {
      toast.error(error.message || 'Failed to save organization');
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      email: '',
      phone: '',
      address: '',
      registrationNumber: '',
      type: 'mfo',
      status: 'active',
    });
  };

  const handleEdit = (org: any) => {
    setFormData({
      name: org.name,
      description: org.description,
      email: org.email,
      phone: org.phone,
      address: org.address,
      registrationNumber: org.registrationNumber,
      type: org.type,
      status: org.status,
    });
    setEditingId(org.id);
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this organization?')) return;
    try {
      await deleteOrganization(id);
      toast.success('Organization deleted');
      loadOrganizations();
    } catch (error: any) {
      toast.error(error.message || 'Failed to delete');
    }
  };

  if (userProfile?.role !== 'admin') {
    return <div className="text-center py-8">You don&apos;t have permission to manage organizations</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Organizations</h1>
          <p className="text-muted-foreground">Manage partner organizations and institutions</p>
        </div>
        <button onClick={() => { resetForm(); setShowForm(!showForm); }} className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">
          <Plus className="w-4 h-4" />
          New Organization
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white rounded-lg border border-gray-200 p-6 space-y-4">
          <h2 className="text-lg font-semibold">{editingId ? 'Edit' : 'Create'} Organization</h2>

          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Organization Name *</label>
              <input type="text" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} className="input w-full" required />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Type *</label>
              <select value={formData.type} onChange={(e) => setFormData({...formData, type: e.target.value as any})} className="input w-full" required>
                <option value="bank">Bank</option>
                <option value="mfo">MFO</option>
                <option value="sacco">SACCO</option>
                <option value="ngo">NGO</option>
                <option value="coop">Cooperative</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Email *</label>
              <input type="email" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} className="input w-full" required />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Phone *</label>
              <input type="tel" value={formData.phone} onChange={(e) => setFormData({...formData, phone: e.target.value})} className="input w-full" required />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Registration Number</label>
              <input type="text" value={formData.registrationNumber} onChange={(e) => setFormData({...formData, registrationNumber: e.target.value})} className="input w-full" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Status</label>
              <select value={formData.status} onChange={(e) => setFormData({...formData, status: e.target.value as any})} className="input w-full">
                <option value="active">Active</option>
                <option value="suspended">Suspended</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Address *</label>
            <textarea value={formData.address} onChange={(e) => setFormData({...formData, address: e.target.value})} className="input w-full" rows={2} required />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Description</label>
            <textarea value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} className="input w-full" rows={2} />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Logo</label>
            <input type="file" accept="image/*" onChange={(e) => setLogoFile(e.target.files?.[0] || null)} className="input w-full" />
            <p className="text-xs text-muted-foreground mt-1">PNG or JPG (max 2MB)</p>
          </div>

          <div className="flex gap-2">
            <button type="submit" className="flex-1 button-primary">Save Organization</button>
            <button type="button" onClick={() => { setShowForm(false); resetForm(); }} className="flex-1 button-secondary">Cancel</button>
          </div>
        </form>
      )}

      {loading ? (
        <div>Loading...</div>
      ) : orgs.length === 0 ? (
        <div className="bg-white rounded-lg border border-gray-200 p-8 text-center">
          <Building2 className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <p className="text-muted-foreground">No organizations created yet</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {orgs.map((org) => (
            <div key={org.id} className="bg-white rounded-lg border border-gray-200 p-6">
              <div className="flex justify-between items-start mb-4">
                <div className="flex gap-4">
                  {org.logo && <img src={org.logo} alt={org.name} className="w-16 h-16 rounded object-cover" />}
                  <div>
                    <h3 className="text-lg font-semibold">{org.name}</h3>
                    <p className="text-sm text-muted-foreground">{org.type.toUpperCase()}</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => handleEdit(org)} className="p-2 text-blue-600 hover:bg-blue-50 rounded">
                    <Edit className="w-4 h-4" />
                  </button>
                  <button onClick={() => handleDelete(org.id)} className="p-2 text-red-600 hover:bg-red-50 rounded">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <div className="space-y-2 text-sm">
                <p><strong>Email:</strong> {org.email}</p>
                <p><strong>Phone:</strong> {org.phone}</p>
                <p><strong>Status:</strong> <span className={`inline-block px-2 py-1 rounded text-xs font-medium ${org.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100'}`}>{org.status}</span></p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
