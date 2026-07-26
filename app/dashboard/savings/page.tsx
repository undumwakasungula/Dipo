'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { db } from '@/lib/firebase';
import { collection, query, where, getDocs, doc, setDoc, Timestamp } from 'firebase/firestore';
import { Target, Users, Plus, TrendingUp } from 'lucide-react';
import { toast } from 'sonner';

interface SavingsGoal {
  id: string;
  name: string;
  description: string;
  targetAmount: number;
  currentAmount: number;
  dueDate: Date;
  category: string;
  status: 'active' | 'completed' | 'abandoned';
  createdAt: Date;
}

interface SavingsGroup {
  id: string;
  name: string;
  description: string;
  members: number;
  totalSavings: number;
  monthlyTarget: number;
  createdAt: Date;
}

export default function SavingsPage() {
  const { user } = useAuth();
  const [goals, setGoals] = useState<SavingsGoal[]>([]);
  const [groups, setGroups] = useState<SavingsGroup[]>([]);
  const [loading, setLoading] = useState(true);
  const [showGoalForm, setShowGoalForm] = useState(false);
  const [showGroupForm, setShowGroupForm] = useState(false);
  const [formData, setFormData] = useState({
    goalName: '',
    goalDescription: '',
    targetAmount: '',
    dueDate: '',
    category: 'general',
  });
  const [groupData, setGroupData] = useState({
    groupName: '',
    groupDescription: '',
    monthlyTarget: '',
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      if (!user) return;

      try {
        // Fetch savings goals
        const goalsQuery = query(
          collection(db, 'savings_goals'),
          where('userId', '==', user.uid)
        );
        const goalsSnap = await getDocs(goalsQuery);
        const goalsList: SavingsGoal[] = [];
        goalsSnap.forEach((doc) => {
          const data = doc.data();
          goalsList.push({
            id: doc.id,
            name: data.name,
            description: data.description,
            targetAmount: data.targetAmount,
            currentAmount: data.currentAmount,
            dueDate: data.dueDate?.toDate() || new Date(),
            category: data.category,
            status: data.status,
            createdAt: data.createdAt?.toDate() || new Date(),
          });
        });
        setGoals(goalsList);

        // Fetch savings groups
        const groupsQuery = query(
          collection(db, 'savings_groups'),
          where('memberIds', 'array-contains', user.uid)
        );
        const groupsSnap = await getDocs(groupsQuery);
        const groupsList: SavingsGroup[] = [];
        groupsSnap.forEach((doc) => {
          const data = doc.data();
          groupsList.push({
            id: doc.id,
            name: data.name,
            description: data.description,
            members: data.memberIds?.length || 0,
            totalSavings: data.totalSavings,
            monthlyTarget: data.monthlyTarget,
            createdAt: data.createdAt?.toDate() || new Date(),
          });
        });
        setGroups(groupsList);
      } catch (error) {
        console.error('Error fetching savings data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user]);

  const handleCreateGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !formData.goalName || !formData.targetAmount || !formData.dueDate) {
      toast.error('Please fill in all required fields');
      return;
    }

    setSubmitting(true);
    try {
      const goalData = {
        userId: user.uid,
        name: formData.goalName,
        description: formData.goalDescription,
        targetAmount: parseFloat(formData.targetAmount),
        currentAmount: 0,
        dueDate: new Date(formData.dueDate),
        category: formData.category,
        status: 'active',
        createdAt: Timestamp.now(),
      };

      await setDoc(doc(collection(db, 'savings_goals')), goalData);

      toast.success('Savings goal created!');
      setFormData({
        goalName: '',
        goalDescription: '',
        targetAmount: '',
        dueDate: '',
        category: 'general',
      });
      setShowGoalForm(false);

      // Refresh goals
      const goalsQuery = query(
        collection(db, 'savings_goals'),
        where('userId', '==', user.uid)
      );
      const goalsSnap = await getDocs(goalsQuery);
      const goalsList: SavingsGoal[] = [];
      goalsSnap.forEach((doc) => {
        const data = doc.data();
        goalsList.push({
          id: doc.id,
          name: data.name,
          description: data.description,
          targetAmount: data.targetAmount,
          currentAmount: data.currentAmount,
          dueDate: data.dueDate?.toDate() || new Date(),
          category: data.category,
          status: data.status,
          createdAt: data.createdAt?.toDate() || new Date(),
        });
      });
      setGoals(goalsList);
    } catch (error) {
      console.error('Error creating goal:', error);
      toast.error('Failed to create goal');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCreateGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !groupData.groupName || !groupData.monthlyTarget) {
      toast.error('Please fill in all required fields');
      return;
    }

    setSubmitting(true);
    try {
      const groupDataObj = {
        name: groupData.groupName,
        description: groupData.groupDescription,
        monthlyTarget: parseFloat(groupData.monthlyTarget),
        totalSavings: 0,
        memberIds: [user.uid],
        createdAt: Timestamp.now(),
      };

      await setDoc(doc(collection(db, 'savings_groups')), groupDataObj);

      toast.success('Savings group created!');
      setGroupData({
        groupName: '',
        groupDescription: '',
        monthlyTarget: '',
      });
      setShowGroupForm(false);

      // Refresh groups
      const groupsQuery = query(
        collection(db, 'savings_groups'),
        where('memberIds', 'array-contains', user.uid)
      );
      const groupsSnap = await getDocs(groupsQuery);
      const groupsList: SavingsGroup[] = [];
      groupsSnap.forEach((doc) => {
        const data = doc.data();
        groupsList.push({
          id: doc.id,
          name: data.name,
          description: data.description,
          members: data.memberIds?.length || 0,
          totalSavings: data.totalSavings,
          monthlyTarget: data.monthlyTarget,
          createdAt: data.createdAt?.toDate() || new Date(),
        });
      });
      setGroups(groupsList);
    } catch (error) {
      console.error('Error creating group:', error);
      toast.error('Failed to create group');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Savings</h1>
        <p className="text-muted-foreground mt-1">Create savings goals and join groups</p>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <button
          onClick={() => setShowGoalForm(true)}
          className="card hover:shadow-lg transition-shadow cursor-pointer flex items-center justify-between"
        >
          <div className="text-left">
            <p className="font-bold">Create Savings Goal</p>
            <p className="text-sm text-muted-foreground">Set a personal savings target</p>
          </div>
          <Plus className="w-6 h-6 text-primary" />
        </button>

        <button
          onClick={() => setShowGroupForm(true)}
          className="card hover:shadow-lg transition-shadow cursor-pointer flex items-center justify-between"
        >
          <div className="text-left">
            <p className="font-bold">Create Savings Group</p>
            <p className="text-sm text-muted-foreground">Start a group savings circle</p>
          </div>
          <Plus className="w-6 h-6 text-secondary" />
        </button>
      </div>

      {/* Create Goal Form */}
      {showGoalForm && (
        <div className="card">
          <h3 className="card-title mb-6">Create Savings Goal</h3>
          <form onSubmit={handleCreateGoal} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Goal Name *</label>
              <input
                type="text"
                value={formData.goalName}
                onChange={(e) =>
                  setFormData({ ...formData, goalName: e.target.value })
                }
                placeholder="e.g., New Phone, Vacation"
                className="input w-full"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Description</label>
              <textarea
                value={formData.goalDescription}
                onChange={(e) =>
                  setFormData({ ...formData, goalDescription: e.target.value })
                }
                placeholder="Why this goal matters..."
                className="input w-full h-24 resize-none"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Target Amount (MWK) *</label>
                <input
                  type="number"
                  value={formData.targetAmount}
                  onChange={(e) =>
                    setFormData({ ...formData, targetAmount: e.target.value })
                  }
                  placeholder="100000"
                  className="input w-full"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Due Date *</label>
                <input
                  type="date"
                  value={formData.dueDate}
                  onChange={(e) =>
                    setFormData({ ...formData, dueDate: e.target.value })
                  }
                  className="input w-full"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Category</label>
              <select
                value={formData.category}
                onChange={(e) =>
                  setFormData({ ...formData, category: e.target.value })
                }
                className="input w-full"
              >
                <option value="general">General</option>
                <option value="education">Education</option>
                <option value="health">Health</option>
                <option value="business">Business</option>
                <option value="emergency">Emergency</option>
              </select>
            </div>

            <div className="flex gap-2">
              <button
                type="submit"
                disabled={submitting}
                className="button-primary flex-1"
              >
                {submitting ? 'Creating...' : 'Create Goal'}
              </button>
              <button
                type="button"
                onClick={() => setShowGoalForm(false)}
                className="button-outline flex-1"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Savings Goals */}
      <div>
        <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
          <Target className="w-5 h-5 text-primary" />
          Your Savings Goals
        </h3>
        {goals.length === 0 ? (
          <div className="card text-center py-12">
            <Target className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
            <p className="text-muted-foreground">No savings goals yet</p>
            <button
              onClick={() => setShowGoalForm(true)}
              className="mt-4 button-primary"
            >
              Create Your First Goal
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {goals.map((goal) => (
              <div key={goal.id} className="card">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h4 className="font-bold">{goal.name}</h4>
                    <p className="text-sm text-muted-foreground">{goal.description}</p>
                  </div>
                  <span className="text-xs px-2 py-1 rounded-full bg-blue-100 text-blue-800">
                    {goal.category}
                  </span>
                </div>

                <div className="space-y-3">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-muted-foreground">Progress</span>
                      <span className="font-medium">
                        {((goal.currentAmount / goal.targetAmount) * 100).toFixed(0)}%
                      </span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-2 overflow-hidden">
                      <div
                        className="bg-primary h-full"
                        style={{
                          width: `${(goal.currentAmount / goal.targetAmount) * 100}%`,
                        }}
                      ></div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div>
                      <p className="text-muted-foreground">Current</p>
                      <p className="font-medium">
                        MWK {goal.currentAmount.toLocaleString()}
                      </p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Target</p>
                      <p className="font-medium">
                        MWK {goal.targetAmount.toLocaleString()}
                      </p>
                    </div>
                  </div>

                  <p className="text-xs text-muted-foreground">
                    Due: {goal.dueDate.toLocaleDateString()}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Create Group Form */}
      {showGroupForm && (
        <div className="card">
          <h3 className="card-title mb-6">Create Savings Group</h3>
          <form onSubmit={handleCreateGroup} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Group Name *</label>
              <input
                type="text"
                value={groupData.groupName}
                onChange={(e) =>
                  setGroupData({ ...groupData, groupName: e.target.value })
                }
                placeholder="e.g., Village Savings Circle"
                className="input w-full"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Description</label>
              <textarea
                value={groupData.groupDescription}
                onChange={(e) =>
                  setGroupData({ ...groupData, groupDescription: e.target.value })
                }
                placeholder="What is this group about?"
                className="input w-full h-24 resize-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Monthly Target (MWK) *</label>
              <input
                type="number"
                value={groupData.monthlyTarget}
                onChange={(e) =>
                  setGroupData({ ...groupData, monthlyTarget: e.target.value })
                }
                placeholder="50000"
                className="input w-full"
                required
              />
            </div>

            <div className="flex gap-2">
              <button
                type="submit"
                disabled={submitting}
                className="button-primary flex-1"
              >
                {submitting ? 'Creating...' : 'Create Group'}
              </button>
              <button
                type="button"
                onClick={() => setShowGroupForm(false)}
                className="button-outline flex-1"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Savings Groups */}
      <div>
        <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
          <Users className="w-5 h-5 text-secondary" />
          Your Savings Groups
        </h3>
        {groups.length === 0 ? (
          <div className="card text-center py-12">
            <Users className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
            <p className="text-muted-foreground">No savings groups yet</p>
            <button
              onClick={() => setShowGroupForm(true)}
              className="mt-4 button-secondary"
            >
              Create Your First Group
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {groups.map((group) => (
              <div key={group.id} className="card">
                <h4 className="font-bold mb-2">{group.name}</h4>
                <p className="text-sm text-muted-foreground mb-4">{group.description}</p>

                <div className="grid grid-cols-2 gap-4 mb-4 p-3 bg-muted rounded-lg text-sm">
                  <div>
                    <p className="text-muted-foreground">Members</p>
                    <p className="font-medium">{group.members}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Monthly Target</p>
                    <p className="font-medium">
                      MWK {group.monthlyTarget.toLocaleString()}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Total Saved</p>
                    <p className="font-medium">
                      MWK {group.totalSavings.toLocaleString()}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Progress</p>
                    <p className="font-medium">
                      {((group.totalSavings / group.monthlyTarget) * 100).toFixed(0)}%
                    </p>
                  </div>
                </div>

                <button className="button-secondary w-full text-sm">View Details</button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
