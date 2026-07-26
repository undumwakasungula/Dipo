'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/lib/auth-context';
import { getSystemSettings, updateSystemSettings } from '@/lib/system-settings';
import { toast } from 'sonner';
import { Settings } from 'lucide-react';

export default function SettingsPage() {
  const { userProfile } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [settings, setSettings] = useState<any>(null);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const data = await getSystemSettings();
      setSettings(data);
    } catch (error) {
      toast.error('Failed to load settings');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateSystemSettings(settings);
      toast.success('Settings updated successfully');
    } catch (error: any) {
      toast.error('Failed to update settings');
    } finally {
      setSaving(false);
    }
  };

  if (!userProfile || userProfile.role !== 'admin') {
    return <div className="text-center py-8">You don&apos;t have permission to access settings</div>;
  }

  if (loading || !settings) return <div className="text-center py-8">Loading...</div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">System Settings</h1>
        <p className="text-muted-foreground">Configure platform-wide settings</p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-lg border border-gray-200 p-6 space-y-6">
        <div>
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Settings className="w-5 h-5" />
            Loan Defaults
          </h2>
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Min Loan Amount (MWK)</label>
              <input type="number" value={settings.loanDefaults.minAmount} onChange={(e) => setSettings({...settings, loanDefaults: {...settings.loanDefaults, minAmount: parseInt(e.target.value)}})} className="input w-full" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Max Loan Amount (MWK)</label>
              <input type="number" value={settings.loanDefaults.maxAmount} onChange={(e) => setSettings({...settings, loanDefaults: {...settings.loanDefaults, maxAmount: parseInt(e.target.value)}})} className="input w-full" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Default Interest Rate (%)</label>
              <input type="number" value={settings.loanDefaults.defaultRate} onChange={(e) => setSettings({...settings, loanDefaults: {...settings.loanDefaults, defaultRate: parseFloat(e.target.value)}})} className="input w-full" step="0.1" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Default Tenure (Months)</label>
              <input type="number" value={settings.loanDefaults.defaultTenure} onChange={(e) => setSettings({...settings, loanDefaults: {...settings.loanDefaults, defaultTenure: parseInt(e.target.value)}})} className="input w-full" />
            </div>
          </div>
        </div>

        <button type="submit" disabled={saving} className="w-full button-primary">
          {saving ? 'Saving...' : 'Save Settings'}
        </button>
      </form>
    </div>
  );
}
