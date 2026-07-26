import Image from 'next/image'

const showcaseImages = [
  {
    src: '/slider/money.jpeg',
    alt: 'Digital wallet experience',
    className: 'left-0 top-0 h-[56%] w-[58%] rotate-[-3deg] z-30',
    duration: '6.2s',
    delay: '0s',
  },
  {
    src: '/slider/investment.jpeg',
    alt: 'Community savings deposit',
    className: 'right-0 top-6 h-[42%] w-[46%] rotate-[4deg] z-40',
    duration: '5.8s',
    delay: '0.8s',
  },
  {
    src: '/slider/growing.jpeg',
    alt: 'Happy Malawian marketplace',
    className: 'left-[14%] bottom-[8%] h-[38%] w-[46%] rotate-[2deg] z-10',
    duration: '6.8s',
    delay: '1.1s',
  },
  {
    src: '/slider/saying.jpeg',
    alt: 'Village savings illustration',
    className: 'right-[8%] bottom-[4%]  w-[42%] rotate-[-2deg] z-20',
    duration: '7s',
    delay: '0.4s',
  },
  {
    src: '/flat-vector-illustration-representing--regulated-a.png',
    alt: 'Regulated finance illustration',
    className: 'left-[28%] top-[24%] h-[28%] w-[30%] rotate-[6deg] z-40',
    duration: '6.4s',
    delay: '1.5s',
  }

]

export default function HeroShowcase() {
  return (
    <div className="relative mx-auto w-full max-w-[800px]">
      <style jsx>{`
        @keyframes drift {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-12px); }
        }

        @keyframes pulseGlow {
          0%, 100% { transform: scale(1); opacity: 0.7; }
          50% { transform: scale(1.05); opacity: 1; }
        }

        .hero-showcase-orb {
          animation: pulseGlow 4.5s ease-in-out infinite;
        }
      `}</style>

      <div className="absolute inset-0 rounded-[2rem] bg-gradient-to-br from-[var(--dipo-navy)]/14 via-transparent to-[var(--dipo-gold)]/16 blur-3xl" />

      <div className="relative overflow-hidden rounded-[2rem] border border-white/70 bg-white/85 p-3 shadow-[0_30px_80px_-30px_rgba(0,45,90,0.35)] backdrop-blur-xl">
        <div className="hero-showcase-orb absolute -left-4 top-6 h-20 w-20 rounded-full bg-dipo-gold/20 blur-2xl" />
        <div className="hero-showcase-orb absolute -right-5 bottom-8 h-24 w-24 rounded-full bg-dipo-navy/15 blur-2xl" />

        <div className="relative h-[430px] overflow-hidden rounded-[1.5rem] border border-dipo-navy/10 bg-dipo-cream-dark/80">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(255,255,255,0.75),_transparent_60%)]" />

          {showcaseImages.map((image) => (
            <div
              key={image.src}
              className={`absolute overflow-hidden rounded-[1.25rem] border border-white/70 bg-white/90 p-2 shadow-lg ${image.className}`}
              style={{
                animation: `drift ${image.duration} ease-in-out infinite`,
                animationDelay: image.delay,
              }}
            >
              <Image
                src={image.src}
                alt={image.alt}
                width={600}
                height={600}
                className="h-full w-full rounded-[0.95rem] object-cover"
                priority
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
