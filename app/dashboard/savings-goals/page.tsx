'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/lib/auth-context';
import { getUserSavingsGoals, createSavingsGoal, updateSavingsGoal, deleteSavingsGoal, calculateProgressPercentage, calculateDaysRemaining } from '@/lib/savings-goals';
import { toast } from 'sonner';
import { Plus, Edit, Trash2, Target, TrendingUp } from 'lucide-react';

export default function SavingsGoalsPage() {
  const { userProfile } = useAuth();
  const [goals, setGoals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    targetAmount: 100000,
    currentAmount: 0,
    deadline: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    category: 'other' as const,
  });

  useEffect(() => {
    if (userProfile?.id) loadGoals();
  }, [userProfile]);

  const loadGoals = async () => {
    try {
      if (!userProfile?.id) return;
      const data = await getUserSavingsGoals(userProfile.id);
      setGoals(data);
    } catch (error) {
      toast.error('Failed to load goals');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userProfile?.id) return;

    try {
      if (editingId) {
        await updateSavingsGoal(editingId, {
          ...formData,
          deadline: new Date(formData.deadline),
        });
        toast.success('Goal updated');
      } else {
        await createSavingsGoal({
          userId: userProfile.id,
          ...formData,
          deadline: new Date(formData.deadline),
          status: 'active',
        });
        toast.success('Goal created');
      }
      setShowForm(false);
      setEditingId(null);
      resetForm();
      loadGoals();
    } catch (error: any) {
      toast.error(error.message || 'Failed to save goal');
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      targetAmount: 100000,
      currentAmount: 0,
      deadline: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      category: 'other',
    });
  };

  const handleEdit = (goal: any) => {
    setFormData({
      name: goal.name,
      description: goal.description,
      targetAmount: goal.targetAmount,
      currentAmount: goal.currentAmount,
      deadline: goal.deadline.toISOString().split('T')[0],
      category: goal.category,
    });
    setEditingId(goal.id);
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this goal?')) return;
    try {
      await deleteSavingsGoal(id);
      toast.success('Goal deleted');
      loadGoals();
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Savings Goals</h1>
          <p className="text-muted-foreground">Set and track your savings targets</p>
        </div>
        <button onClick={() => { resetForm(); setShowForm(!showForm); }} className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">
          <Plus className="w-4 h-4" />
          New Goal
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white rounded-lg border border-gray-200 p-6 space-y-4">
          <h2 className="text-lg font-semibold">{editingId ? 'Edit' : 'Create'} Savings Goal</h2>
          
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Goal Name *</label>
              <input type="text" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} className="input w-full" required />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Category *</label>
              <select value={formData.category} onChange={(e) => setFormData({...formData, category: e.target.value as any})} className="input w-full" required>
                <option value="education">Education</option>
                <option value="emergency">Emergency Fund</option>
                <option value="home">Home</option>
                <option value="business">Business</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Target Amount (MWK) *</label>
              <input type="number" value={formData.targetAmount} onChange={(e) => setFormData({...formData, targetAmount: parseInt(e.target.value)})} className="input w-full" required />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Current Amount (MWK)</label>
              <input type="number" value={formData.currentAmount} onChange={(e) => setFormData({...formData, currentAmount: parseInt(e.target.value)})} className="input w-full" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Target Deadline *</label>
              <input type="date" value={formData.deadline} onChange={(e) => setFormData({...formData, deadline: e.target.value})} className="input w-full" required />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Description</label>
            <textarea value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} className="input w-full" rows={2} />
          </div>

          <div className="flex gap-2">
            <button type="submit" className="flex-1 button-primary">Save Goal</button>
            <button type="button" onClick={() => { setShowForm(false); resetForm(); }} className="flex-1 button-secondary">Cancel</button>
          </div>
        </form>
      )}

      {loading ? (
        <div>Loading...</div>
      ) : goals.length === 0 ? (
        <div className="bg-white rounded-lg border border-gray-200 p-8 text-center">
          <Target className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <p className="text-muted-foreground">No savings goals created yet</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {goals.map((goal) => {
            const progress = calculateProgressPercentage(goal.currentAmount, goal.targetAmount);
            const daysLeft = calculateDaysRemaining(goal.deadline);
            return (
              <div key={goal.id} className="bg-white rounded-lg border border-gray-200 p-6">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-lg font-semibold">{goal.name}</h3>
                    <p className="text-sm text-muted-foreground">{goal.description}</p>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => handleEdit(goal)} className="p-2 text-blue-600 hover:bg-blue-50 rounded">
                      <Edit className="w-4 h-4" />
                    </button>
                    <button onClick={() => handleDelete(goal.id)} className="p-2 text-red-600 hover:bg-red-50 rounded">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="space-y-3">
                  <div>
                    <div className="flex justify-between mb-1 text-sm">
                      <span>Progress</span>
                      <span className="font-medium">{progress}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div className="bg-blue-600 h-2 rounded-full" style={{width: `${progress}%`}} />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-4 text-sm">
                    <div>
                      <p className="text-muted-foreground mb-1">Saved</p>
                      <p className="font-medium">MWK {goal.currentAmount.toLocaleString()}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground mb-1">Target</p>
                      <p className="font-medium">MWK {goal.targetAmount.toLocaleString()}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground mb-1">Days Left</p>
                      <p className={`font-medium ${daysLeft < 0 ? 'text-red-600' : ''}`}>{Math.max(daysLeft, 0)}</p>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
