'use client'

import { cn } from '@/lib/utils'

interface AnimatedBarsProps {
  values: number[]
  className?: string
  barClassName?: string
}

export function AnimatedBars({ values, className, barClassName }: AnimatedBarsProps) {
  return (
    <div className={cn('flex items-end gap-1.5 h-16', className)}>
      {values.map((h, i) => (
        <div
          key={i}
          className={cn('flex-1 rounded-t origin-bottom dipo-bar-grow', barClassName || 'bg-white/30')}
          style={{
            height: `${h}%`,
            animationDelay: `${i * 100}ms`,
          }}
        />
      ))}
    </div>
  )
}

interface AnimatedProgressProps {
  value: number
  className?: string
  barClassName?: string
  delay?: number
}

export function AnimatedProgress({ value, className, barClassName, delay = 0 }: AnimatedProgressProps) {
  return (
    <div className={cn('h-2 overflow-hidden rounded-full bg-muted', className)}>
      <div
        className={cn('h-full rounded-full dipo-progress-grow', barClassName || 'bg-dipo-navy')}
        style={{ width: `${Math.min(value, 100)}%`, animationDelay: `${delay}ms` }}
      />
    </div>
  )
}
