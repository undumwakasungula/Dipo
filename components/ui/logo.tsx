import Image from 'next/image'
import Link from 'next/link'

interface LogoProps {
  href?: string
  compact?: boolean
  className?: string
  showText?: boolean
}

function Logo({ href, compact = false, className = '', showText = true }: LogoProps) {
  const content = (
    <div className={`flex items-center  gap-2 ${className}`.trim()}>
      <div className="relative flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden ">
        <Image
          src="/logo.png"
          alt="DIPO logo"
          width={80}
          height={80}
          priority
          className="object-contain"
        />
      </div>
      {showText &&
        (
          <h2 className = "text-[11px] font-medium uppercase tracking-[0.28em] text-muted-foreground">|</h2>

        )
      }
      
      {showText && (
        <div className="min-w-0">
          <p className="text-[11px] font-medium uppercase tracking-[0.28em] text-muted-foreground">
            {compact ? 'Fintech' : 'Trusted finance'}
          </p>
        </div>
      )}
    </div>
  )

  if (!href) return content

  return (
    <Link href={href} className="block ">
      {content}
    </Link>
  )
}

export default Logo