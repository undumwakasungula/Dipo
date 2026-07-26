'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { getTrustScore, recalculateTrustScore, type TrustScore } from '@/lib/trust-score';
import { RefreshCw } from 'lucide-react';
import { toast } from 'sonner';
import { TrustGauge } from '@/components/dashboard/trust-gauge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

const TIER_COLORS = {
  bronze: { badge: 'orange' as const, label: 'Bronze Tier' },
  silver: { badge: 'navy' as const, label: 'Silver Tier' },
  gold: { badge: 'gold' as const, label: 'Gold Tier' },
  platinum: { badge: 'green' as const, label: 'Platinum Tier' },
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

  const tierInfo = TIER_COLORS[trustScore.tier];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="dipo-section-label mb-1">Trust Hub</p>
          <h1 className="text-3xl font-bold text-[var(--dipo-navy)]">AI Trust Score</h1>
          <p className="mt-1 text-muted-foreground">Your financial credibility score based on real activity.</p>
        </div>
        <button
          onClick={handleRecalculate}
          disabled={recalculating}
          className="button-outline py-2"
        >
          <RefreshCw className={`h-4 w-4 ${recalculating ? 'animate-spin' : ''}`} />
          Recalculate
        </button>
      </div>

      <Card>
        <div className="flex flex-wrap items-center gap-8">
          <TrustGauge
            score={trustScore.score}
            maxScore={1000}
            size="lg"
            tier={tierInfo.label}
            riskLevel={trustScore.score >= 700 ? 'Low Risk' : trustScore.score >= 500 ? 'Moderate' : 'High Risk'}
          />
          <div className="flex-1 space-y-4">
            <div className="flex flex-wrap gap-2">
              <Badge variant={tierInfo.badge}>{tierInfo.label}</Badge>
              <Badge variant="green">{trustScore.score >= 700 ? 'Low Risk' : trustScore.score >= 500 ? 'Moderate Risk' : 'High Risk'}</Badge>
            </div>
            {trustScore.recommendations && trustScore.recommendations.length > 0 && (
              <div className="rounded-xl border-l-4 border-[var(--dipo-green)] bg-[var(--dipo-green-light)] p-4">
                <p className="mb-1 text-xs font-semibold text-[var(--dipo-green)]">AI Recommendations</p>
                <ul className="space-y-1 text-sm text-muted-foreground">
                  {trustScore.recommendations.map((rec, i) => (
                    <li key={i}>• {rec}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </Card>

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
      <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
        {(['bronze', 'silver', 'gold', 'platinum'] as const).map((tier) => {
          const info = TIER_COLORS[tier];
          const isCurrentTier = trustScore.tier === tier;
          return (
            <Card key={tier} className={isCurrentTier ? 'ring-2 ring-[var(--dipo-gold)]' : 'opacity-60'}>
              <Badge variant={info.badge} className="mb-3 capitalize">{tier}</Badge>
              <p className="mb-4 text-2xl font-bold text-[var(--dipo-navy)]">
                {tier === 'bronze' ? '0–499' : tier === 'silver' ? '500–699' : tier === 'gold' ? '700–849' : '850+'}
              </p>
              <ul className="space-y-1 text-sm text-muted-foreground">
                {tier === 'bronze' && (<><li>• Basic access</li><li>• Small loans</li></>)}
                {tier === 'silver' && (<><li>• Higher limits</li><li>• Medium loans</li></>)}
                {tier === 'gold' && (<><li>• Premium access</li><li>• Larger loans</li></>)}
                {tier === 'platinum' && (<><li>• VIP access</li><li>• Best rates</li></>)}
              </ul>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
