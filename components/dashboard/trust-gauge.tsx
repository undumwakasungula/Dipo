'use client'

import { cn } from '@/lib/utils'

interface TrustGaugeProps {
  score: number
  maxScore?: number
  size?: 'sm' | 'md' | 'lg'
  tier?: string
  riskLevel?: string
  className?: string
}

export function TrustGauge({
  score,
  maxScore = 100,
  size = 'md',
  tier,
  riskLevel,
  className,
}: TrustGaugeProps) {
  const percentage = Math.min((score / maxScore) * 100, 100)
  const circumference = 2 * Math.PI * 45
  const strokeDashoffset = circumference - (percentage / 100) * circumference * 0.75

  const sizes = {
    sm: { wrapper: 'w-24 h-24', text: 'text-xl', sub: 'text-[10px]' },
    md: { wrapper: 'w-32 h-32', text: 'text-3xl', sub: 'text-xs' },
    lg: { wrapper: 'w-40 h-40', text: 'text-4xl', sub: 'text-sm' },
  }

  const s = sizes[size]

  return (
    <div className={cn('flex flex-col items-center', className)}>
      <div className={cn('relative', s.wrapper)}>
        <svg className="w-full h-full -rotate-[135deg]" viewBox="0 0 100 100">
          <circle
            cx="50"
            cy="50"
            r="45"
            fill="none"
            stroke="#e8e4dc"
            strokeWidth="8"
            strokeDasharray={`${circumference * 0.75} ${circumference}`}
            strokeLinecap="round"
          />
          <circle
            cx="50"
            cy="50"
            r="45"
            fill="none"
            stroke="var(--dipo-navy)"
            strokeWidth="8"
            strokeDasharray={`${circumference * 0.75} ${circumference}`}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            className="transition-all duration-700"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className={cn('font-bold text-[var(--dipo-navy)]', s.text)}>{score}</span>
          {riskLevel && (
            <span className={cn('font-medium text-muted-foreground uppercase', s.sub)}>
              {riskLevel}
            </span>
          )}
        </div>
      </div>
      {tier && (
        <span className="mt-2 dipo-badge-gold">{tier}</span>
      )}
    </div>
  )
}
