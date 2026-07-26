'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { getTrustScore, recalculateTrustScore, type TrustScore } from '@/lib/trust-score';
import { TrendingUp, Award, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';

const TIER_COLORS = {
  bronze: { bg: 'bg-amber-100', text: 'text-amber-800', accent: '#b45309' },
  silver: { bg: 'bg-slate-100', text: 'text-slate-800', accent: '#475569' },
  gold: { bg: 'bg-yellow-100', text: 'text-yellow-800', accent: '#ca8a04' },
  platinum: { bg: 'bg-blue-100', text: 'text-blue-800', accent: '#0066cc' },
};

export default function TrustScorePage() {
  const { user } = useAuth();
  const [trustScore, setTrustScore] = useState<TrustScore | null>(null);
  const [loading, setLoading] = useState(true);
  const [recalculating, setRecalculating] = useState(false);

  useEffect(() => {
    const fetchTrustScore = async () => {
      if (!user) return;

      try {
        const score = await getTrustScore(user.uid);
        setTrustScore(score);
      } catch (error) {
        console.error('Error fetching trust score:', error);
        toast.error('Failed to load trust score');
      } finally {
        setLoading(false);
      }
    };

    fetchTrustScore();
  }, [user]);

  const handleRecalculate = async () => {
    if (!user) return;

    setRecalculating(true);
    try {
      const updatedScore = await recalculateTrustScore(user.uid);
      setTrustScore(updatedScore);
      toast.success('Trust score recalculated');
    } catch (error) {
      console.error('Error recalculating:', error);
      toast.error('Failed to recalculate trust score');
    } finally {
      setRecalculating(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!trustScore) {
    return (
      <div className="card">
        <p className="text-center text-muted-foreground">No trust score data available</p>
      </div>
    );
  }

  const tierColor = TIER_COLORS[trustScore.tier];

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">AI Trust Score</h1>
          <p className="text-muted-foreground mt-1">
            Your financial credibility score based on activity
          </p>
        </div>
        <button
          onClick={handleRecalculate}
          disabled={recalculating}
          className="flex items-center gap-2 px-4 py-2 rounded-lg border border-border hover:bg-muted transition-colors"
        >
          <RefreshCw className={`w-4 h-4 ${recalculating ? 'animate-spin' : ''}`} />
          Recalculate
        </button>
      </div>

      {/* Score Overview Card */}
      <div className={`card ${tierColor.bg}`}>
        <div className="flex items-center justify-between">
          <div>
            <p className={`text-sm font-medium ${tierColor.text}`}>Your Score</p>
            <p className="text-5xl font-bold mt-2">{trustScore.score}</p>
            <div className="flex items-center gap-2 mt-4">
              <Award className={`w-5 h-5 ${tierColor.text}`} />
              <span className={`font-semibold capitalize ${tierColor.text}`}>
                {trustScore.tier} Tier
              </span>
            </div>
          </div>
          <div className="flex items-end">
            <div className="flex-1 bg-white/30 rounded-full h-32 w-32 flex items-center justify-center">
              <div className="text-center">
                <p className="text-sm opacity-75">Max Score</p>
                <p className="text-2xl font-bold">1000</p>
              </div>
            </div>
          </div>
        </div>

        {/* Score Bar */}
        <div className="mt-6 pt-6 border-t border-current border-opacity-10">
          <div className="w-full bg-white/30 rounded-full h-3 overflow-hidden">
            <div
              className="bg-current h-full transition-all"
              style={{ width: `${(trustScore.score / 1000) * 100}%` }}
            ></div>
          </div>
        </div>
      </div>

      {/* Factors Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Savings History */}
        <div className="card">
          <h3 className="card-title mb-4">Savings History</h3>
          <div className="space-y-3">
            <div className="flex items-end justify-between">
              <div className="flex-1">
                <div className="bg-muted rounded-full h-2 overflow-hidden mb-2">
                  <div
                    className="bg-primary h-full"
                    style={{
                      width: `${(trustScore.factors.savingsHistory / 300) * 100}%`,
                    }}
                  ></div>
                </div>
              </div>
              <p className="font-bold text-lg ml-4">
                {trustScore.factors.savingsHistory}/300
              </p>
            </div>
            <p className="text-sm text-muted-foreground">
              Total deposits and savings activity
            </p>
          </div>
        </div>

        {/* Repayment History */}
        <div className="card">
          <h3 className="card-title mb-4">Repayment History</h3>
          <div className="space-y-3">
            <div className="flex items-end justify-between">
              <div className="flex-1">
                <div className="bg-muted rounded-full h-2 overflow-hidden mb-2">
                  <div
                    className="bg-secondary h-full"
                    style={{
                      width: `${(trustScore.factors.repaymentHistory / 300) * 100}%`,
                    }}
                  ></div>
                </div>
              </div>
              <p className="font-bold text-lg ml-4">
                {trustScore.factors.repaymentHistory}/300
              </p>
            </div>
            <p className="text-sm text-muted-foreground">
              On-time loan repayments
            </p>
          </div>
        </div>

        {/* Account Age */}
        <div className="card">
          <h3 className="card-title mb-4">Account Age</h3>
          <div className="space-y-3">
            <div className="flex items-end justify-between">
              <div className="flex-1">
                <div className="bg-muted rounded-full h-2 overflow-hidden mb-2">
                  <div
                    className="bg-accent h-full"
                    style={{
                      width: `${(trustScore.factors.accountAge / 200) * 100}%`,
                    }}
                  ></div>
                </div>
              </div>
              <p className="font-bold text-lg ml-4">
                {trustScore.factors.accountAge}/200
              </p>
            </div>
            <p className="text-sm text-muted-foreground">
              Time as DIPO member
            </p>
          </div>
        </div>

        {/* Transaction Volume */}
        <div className="card">
          <h3 className="card-title mb-4">Transaction Volume</h3>
          <div className="space-y-3">
            <div className="flex items-end justify-between">
              <div className="flex-1">
                <div className="bg-muted rounded-full h-2 overflow-hidden mb-2">
                  <div
                    className="bg-amber-500 h-full"
                    style={{
                      width: `${(trustScore.factors.transactionVolume / 200) * 100}%`,
                    }}
                  ></div>
                </div>
              </div>
              <p className="font-bold text-lg ml-4">
                {trustScore.factors.transactionVolume}/200
              </p>
            </div>
            <p className="text-sm text-muted-foreground">
              Number of transactions
            </p>
          </div>
        </div>
      </div>

      {/* Score Explanation */}
      <div className="card">
        <h3 className="card-title mb-4">How Your Score Works</h3>
        <div className="space-y-4 text-sm">
          <div>
            <p className="font-medium mb-1">Savings History (Up to 300 points)</p>
            <p className="text-muted-foreground">
              Earned through consistent deposits and savings activity
            </p>
          </div>
          <div>
            <p className="font-medium mb-1">Repayment History (Up to 300 points)</p>
            <p className="text-muted-foreground">
              Earned by repaying loans on time
            </p>
          </div>
          <div>
            <p className="font-medium mb-1">Account Age (Up to 200 points)</p>
            <p className="text-muted-foreground">
              Earned by being an active member for longer
            </p>
          </div>
          <div>
            <p className="font-medium mb-1">Transaction Volume (Up to 200 points)</p>
            <p className="text-muted-foreground">
              Earned through regular platform transactions
            </p>
          </div>
        </div>
      </div>

      {/* Tier Benefits */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {(['bronze', 'silver', 'gold', 'platinum'] as const).map((tier) => {
          const colors = TIER_COLORS[tier];
          const isCurrentTier = trustScore.tier === tier;
          return (
            <div
              key={tier}
              className={`card ${isCurrentTier ? colors.bg : 'opacity-50'}`}
            >
              <p className={`font-bold capitalize mb-2 ${isCurrentTier ? colors.text : ''}`}>
                {tier}
              </p>
              <p className="text-2xl font-bold mb-4">
                {tier === 'bronze' ? '0-499' : tier === 'silver' ? '500-699' : tier === 'gold' ? '700-849' : '850+'}
              </p>
              <ul className="text-sm space-y-1">
                {tier === 'bronze' && (
                  <>
                    <li>• Basic access</li>
                    <li>• Small loans</li>
                  </>
                )}
                {tier === 'silver' && (
                  <>
                    <li>• Higher limits</li>
                    <li>• Medium loans</li>
                  </>
                )}
                {tier === 'gold' && (
                  <>
                    <li>• Premium access</li>
                    <li>• Larger loans</li>
                  </>
                )}
                {tier === 'platinum' && (
                  <>
                    <li>• VIP access</li>
                    <li>• Unlimited loans</li>
                  </>
                )}
              </ul>
            </div>
          );
        })}
      </div>
    </div>
  );
}
