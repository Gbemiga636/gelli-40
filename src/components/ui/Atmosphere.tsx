function Corner({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 64 64" className={`absolute h-11 w-11 text-silver sm:h-16 sm:w-16 ${className}`} fill="none">
      <path d="M2 40V2h38" stroke="currentColor" strokeWidth="1.2" />
      <path d="M8 30V8h22" stroke="currentColor" strokeWidth="0.8" opacity="0.7" />
      <path d="M2 2l12 12" stroke="currentColor" strokeWidth="0.8" />
      <path d="M14 14l4-4 4 4-4 4z" fill="currentColor" />
      <circle cx="40" cy="2" r="1.6" fill="currentColor" />
      <circle cx="2" cy="40" r="1.6" fill="currentColor" />
    </svg>
  );
}

function WaveLayer({
  className,
  d,
  fill,
  duration,
  delay = 0,
}: {
  className: string;
  d: string;
  fill: string;
  duration: string;
  delay?: number;
}) {
  return (
    <svg
      className={`wave-layer absolute inset-0 h-full w-[220%] ${className}`}
      viewBox="0 0 1440 320"
      preserveAspectRatio="none"
      aria-hidden
      style={{ animationDuration: duration, animationDelay: `${delay}s` }}
    >
      <path d={d} fill={fill} />
    </svg>
  );
}

export function Atmosphere() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <div className="absolute inset-0 bg-[linear-gradient(180deg,#e8eef5_0%,#f4f7fa_26%,#e2e8f0_58%,#cdd9e6_100%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_18%,rgba(255,255,255,0.92),transparent_52%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_55%,rgba(255,255,255,0.28),transparent_48%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_88%,rgba(130,155,180,0.38),transparent_58%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_50%,transparent_45%,rgba(70,90,115,0.12)_100%)]" />

      <div className="absolute inset-0 opacity-90">
        <WaveLayer
          className="wave-a opacity-50"
          duration="20s"
          d="M0,96L48,112C96,128,192,160,288,165.3C384,171,480,149,576,138.7C672,128,768,128,864,144C960,160,1056,192,1152,197.3C1248,203,1344,181,1392,170.7L1440,160L1440,320L0,320Z"
          fill="rgba(170,190,210,0.35)"
        />
        <WaveLayer
          className="wave-b opacity-60"
          duration="15s"
          delay={-4}
          d="M0,160L60,154.7C120,149,240,139,360,144C480,149,600,171,720,176C840,181,960,171,1080,154.7C1200,139,1320,117,1380,106.7L1440,96L1440,320L0,320Z"
          fill="rgba(190,200,215,0.28)"
        />
        <WaveLayer
          className="wave-a opacity-70"
          duration="12s"
          delay={-2}
          d="M0,192L80,186.7C160,181,320,171,480,176C640,181,800,203,960,208C1120,213,1280,203,1360,197.3L1440,192L1440,320L0,320Z"
          fill="rgba(236,240,246,0.42)"
        />
        <WaveLayer
          className="wave-b opacity-55"
          duration="17s"
          delay={-7}
          d="M0,64L48,80C96,96,192,128,288,133.3C384,139,480,117,576,112C672,107,768,117,864,138.7C960,160,1056,192,1152,186.7C1248,181,1344,139,1392,117.3L1440,96L1440,0L0,0Z"
          fill="rgba(250,252,255,0.48)"
        />
      </div>

      <div className="caustic absolute inset-0 opacity-55" />
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(247,248,250,0.4)_0%,transparent_30%,transparent_70%,rgba(247,248,250,0.45)_100%)]" />

      <div className="absolute inset-[10px] border border-silver/55 sm:inset-4" />
      <div className="absolute inset-[15px] border border-silver/22 sm:inset-[22px]" />
      <Corner className="left-[10px] top-[10px] sm:left-4 sm:top-4" />
      <Corner className="right-[10px] top-[10px] rotate-90 sm:right-4 sm:top-4" />
      <Corner className="bottom-[10px] right-[10px] rotate-180 sm:bottom-4 sm:right-4" />
      <Corner className="bottom-[10px] left-[10px] -rotate-90 sm:bottom-4 sm:left-4" />
    </div>
  );
}
