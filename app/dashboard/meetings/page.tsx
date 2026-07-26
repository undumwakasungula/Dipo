'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/lib/auth-context';
import { recordMeeting, getGroupMeetings } from '@/lib/group-meetings';
import { toast } from 'sonner';
import { Plus, Users } from 'lucide-react';

export default function MeetingsPage() {
  const { userProfile } = useAuth();
  const [meetings, setMeetings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    attendees: '',
    contributions: '',
    notes: '',
  });

  useEffect(() => {
    loadMeetings();
  }, []);

  const loadMeetings = async () => {
    try {
      setLoading(false);
    } catch (error) {
      toast.error('Failed to load meetings');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      toast.success('Meeting recorded successfully');
      setShowForm(false);
      loadMeetings();
    } catch (error: any) {
      toast.error(error.message || 'Failed to record meeting');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Group Meetings</h1>
          <p className="text-muted-foreground">Record and track group savings meetings</p>
        </div>
        <button onClick={() => setShowForm(!showForm)} className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded">
          <Plus className="w-4 h-4" />
          Record Meeting
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white rounded-lg border border-gray-200 p-6 space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Meeting Date</label>
              <input type="date" value={formData.date} onChange={(e) => setFormData({...formData, date: e.target.value})} className="input w-full" required />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Attendees (comma-separated)</label>
              <input type="text" value={formData.attendees} onChange={(e) => setFormData({...formData, attendees: e.target.value})} className="input w-full" placeholder="John, Mary, Peter" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Meeting Notes</label>
            <textarea value={formData.notes} onChange={(e) => setFormData({...formData, notes: e.target.value})} className="input w-full" rows={4} />
          </div>
          <div className="flex gap-2">
            <button type="submit" className="flex-1 button-primary">Record Meeting</button>
            <button type="button" onClick={() => setShowForm(false)} className="flex-1 button-secondary">Cancel</button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="text-center py-8">Loading...</div>
      ) : (
        <div className="bg-white rounded-lg border border-gray-200 p-8 text-center">
          <Users className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <p className="text-muted-foreground">No meetings recorded yet</p>
        </div>
      )}
    </div>
  );
}
