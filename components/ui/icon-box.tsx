import { cn } from '@/lib/utils'
import type { LucideIcon } from 'lucide-react'

type IconBoxVariant = 'navy' | 'gold' | 'green' | 'cream' | 'brown'

interface IconBoxProps {
  icon: LucideIcon
  variant?: IconBoxVariant
  size?: 'sm' | 'md' | 'lg'
  animate?: boolean
  className?: string
}

const variants: Record<IconBoxVariant, string> = {
  navy: 'bg-[#e6eef5] text-dipo-navy',
  gold: 'bg-[#f5ead8] text-dipo-gold',
  green: 'bg-dipo-green-light text-dipo-green',
  cream: 'bg-dipo-cream-dark text-dipo-navy',
  brown: 'bg-white/20 text-white',
}

const sizes = {
  sm: 'h-9 w-9 [&_svg]:h-4 [&_svg]:w-4',
  md: 'h-12 w-12 [&_svg]:h-6 [&_svg]:w-6',
  lg: 'h-16 w-16 [&_svg]:h-8 [&_svg]:w-8',
}

export function IconBox({
  icon: Icon,
  variant = 'navy',
  size = 'md',
  animate = false,
  className,
}: IconBoxProps) {
  return (
    <div
      className={cn(
        'group flex shrink-0 items-center justify-center rounded-2xl transition-transform duration-300',
        variants[variant],
        sizes[size],
        animate && 'dipo-icon-hover group-hover:scale-110',
        className
      )}
    >
      <Icon className="transition-transform duration-300 group-hover:scale-110" />
    </div>
  )
}
