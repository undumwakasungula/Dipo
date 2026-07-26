import { cn } from '@/lib/utils'

type BadgeVariant = 'default' | 'gold' | 'green' | 'navy' | 'orange' | 'red' | 'outline'

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant
}

export function Badge({ className, variant = 'default', children, ...props }: BadgeProps) {
  const variants: Record<BadgeVariant, string> = {
    default: 'bg-muted text-muted-foreground',
    gold: 'bg-[#f5ead8] text-[var(--dipo-gold)]',
    green: 'bg-[var(--dipo-green-light)] text-[var(--dipo-green)]',
    navy: 'bg-[#e6eef5] text-[var(--dipo-navy)]',
    orange: 'bg-orange-50 text-orange-700',
    red: 'bg-red-50 text-red-700',
    outline: 'border border-border bg-transparent text-muted-foreground',
  }

  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wide',
        variants[variant],
        className
      )}
      {...props}
    >
      {children}
    </span>
  )
}
