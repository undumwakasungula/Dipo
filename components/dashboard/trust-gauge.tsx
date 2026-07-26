'use client'

import { useEffect, useState } from 'react'
import { cn } from '@/lib/utils'

interface TrustGaugeProps {
  score: number
  maxScore?: number
  size?: 'sm' | 'md' | 'lg'
  tier?: string
  riskLevel?: string
  className?: string
  animate?: boolean
}

export function TrustGauge({
  score,
  maxScore = 100,
  size = 'md',
  tier,
  riskLevel,
  className,
  animate = true,
}: TrustGaugeProps) {
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    if (animate) {
      const t = setTimeout(() => setMounted(true), 100)
      return () => clearTimeout(t)
    }
    setMounted(true)
  }, [animate])

  const percentage = Math.min((score / maxScore) * 100, 100)
  const circumference = 2 * Math.PI * 45
  const targetOffset = circumference - (percentage / 100) * circumference * 0.75
  const strokeDashoffset = mounted ? targetOffset : circumference

  const sizes = {
    sm: { wrapper: 'w-24 h-24', text: 'text-xl', sub: 'text-[10px]' },
    md: { wrapper: 'w-32 h-32', text: 'text-3xl', sub: 'text-xs' },
    lg: { wrapper: 'w-40 h-40', text: 'text-4xl', sub: 'text-sm' },
  }

  const s = sizes[size]

  return (
    <div className={cn('flex flex-col items-center', className)}>
      <div className={cn('relative', s.wrapper)}>
        {/* Glow ring */}
        <div className="absolute inset-2 rounded-full bg-[var(--dipo-navy)]/5 dipo-pulse-glow opacity-50" />
        <svg className="relative w-full h-full -rotate-[135deg]" viewBox="0 0 100 100">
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
            stroke="url(#gaugeGradient)"
            strokeWidth="8"
            strokeDasharray={`${circumference * 0.75} ${circumference}`}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            className="transition-all duration-[1.5s] ease-out"
          />
          <defs>
            <linearGradient id="gaugeGradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="var(--dipo-navy)" />
              <stop offset="100%" stopColor="var(--dipo-green)" />
            </linearGradient>
          </defs>
        </svg>
        <div className={cn('absolute inset-0 flex flex-col items-center justify-center', mounted && 'dipo-scale-in')}>
          <span className={cn('font-bold text-[var(--dipo-navy)]', s.text)}>{mounted ? score : 0}</span>
          {riskLevel && (
            <span className={cn('font-medium text-muted-foreground uppercase', s.sub)}>
              {riskLevel}
            </span>
          )}
        </div>
      </div>
      {tier && (
        <span className={cn('mt-2 dipo-badge-gold', mounted && 'dipo-animate-in')} style={{ animationDelay: '0.8s' }}>
          {tier}
        </span>
      )}
    </div>
  )
}
