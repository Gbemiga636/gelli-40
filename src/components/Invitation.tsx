import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { event } from "@/lib/event";
import { Logo } from "./ui/Logo";
import { DetailsModal } from "./DetailsModal";

const ease = [0.22, 1, 0.36, 1] as const;

function TypeSilver({
  text,
  className,
  start,
  letterMs = 110,
}: {
  text: string;
  className?: string;
  start: boolean;
  letterMs?: number;
}) {
  const reduce = useReducedMotion();
  const [shown, setShown] = useState(reduce ? text.length : 0);

  useEffect(() => {
    if (!start) {
      setShown(reduce ? text.length : 0);
      return;
    }
    if (reduce) {
      setShown(text.length);
      return;
    }
    setShown(0);
    const timers: number[] = [];
    for (let i = 1; i <= text.length; i++) {
      timers.push(window.setTimeout(() => setShown(i), i * letterMs));
    }
    return () => timers.forEach(clearTimeout);
  }, [start, text, letterMs, reduce]);

  const visible = text.slice(0, shown);
  const writing = start && shown < text.length;

  return (
    <p
      className={`relative inline-flex items-baseline justify-center font-display font-semibold tracking-[0.08em] ${className ?? ""}`}
      aria-label={text}
    >
      <span className="silver-foil whitespace-pre">{visible || "\u00A0"}</span>
      {writing ? (
        <span
          aria-hidden
          className="ml-[2px] inline-block h-[0.82em] w-[2px] translate-y-[0.06em] rounded-full bg-silver-deep/80 shadow-[0_0_8px_rgba(160,175,195,0.75)]"
        />
      ) : null}
    </p>
  );
}

function SilverFlourish({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 320 48"
      className={className}
      fill="none"
      aria-hidden
    >
      <path
        d="M8 24c36-18 72-18 108 0s72 18 108 0 72-18 88-8"
        stroke="url(#silverStroke)"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <path
        d="M140 24h40M152 16l8 8-8 8M168 16l-8 8 8 8"
        stroke="url(#silverStroke)"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <defs>
        <linearGradient id="silverStroke" x1="0" y1="0" x2="320" y2="0">
          <stop offset="0%" stopColor="#9aa5b4" stopOpacity="0.15" />
          <stop offset="40%" stopColor="#dfe5ed" />
          <stop offset="55%" stopColor="#7a8696" />
          <stop offset="100%" stopColor="#9aa5b4" stopOpacity="0.15" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export function Invitation({
  reveal,
  typewrite,
}: {
  reveal: boolean;
  typewrite: boolean;
}) {
  const [phase, setPhase] = useState<"idle" | "gelli" | "forty" | "done">("idle");
  const [detailsOpen, setDetailsOpen] = useState(false);

  useEffect(() => {
    if (!typewrite) {
      setPhase("idle");
      return;
    }
    setPhase("gelli");
    const toForty = window.setTimeout(() => setPhase("forty"), 5 * 100 + 140);
    const toDone = window.setTimeout(() => setPhase("done"), 5 * 100 + 140 + 2 * 120 + 160);
    return () => {
      clearTimeout(toForty);
      clearTimeout(toDone);
    };
  }, [typewrite]);

  return (
    <>
      <section className="relative z-10 box-border flex h-[100dvh] max-h-[100dvh] items-stretch justify-center overflow-hidden p-[clamp(12px,2.6vw,22px)]">
        <motion.div
          className="relative flex h-full w-full max-w-[780px] flex-col items-center justify-center gap-[clamp(5px,1.1dvh,12px)] overflow-hidden rounded-[28px] border border-silver/50 bg-[linear-gradient(165deg,rgba(255,255,255,0.94)_0%,rgba(241,244,248,0.9)_48%,rgba(214,222,232,0.82)_100%)] px-[clamp(14px,4vw,36px)] py-[clamp(12px,2.2dvh,26px)] shadow-[0_30px_70px_-28px_rgba(40,55,75,0.42),inset_0_1px_0_rgba(255,255,255,0.95)] backdrop-blur-[3px]"
          initial={{ opacity: 0, scale: 0.97 }}
          animate={reveal ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.97 }}
          transition={{ duration: 0.9, ease }}
        >
          <span aria-hidden className="pointer-events-none absolute inset-[10px] rounded-[20px] border border-silver/35 sm:inset-[14px]" />
          <span aria-hidden className="pointer-events-none absolute inset-[16px] rounded-[16px] border border-silver/15 sm:inset-[20px]" />

          <div className="relative z-[1] w-[clamp(92px,13.5dvh,148px)]">
            <Logo priority />
          </div>

          <div className="relative z-[1] -mt-[clamp(2px,0.5dvh,8px)] flex w-full flex-col items-center">
            <TypeSilver
              text="GELLI"
              start={phase !== "idle"}
              letterMs={100}
              className="text-[clamp(3.2rem,12.5dvh,7.2rem)] leading-none"
            />
            <TypeSilver
              text="40"
              start={phase === "forty" || phase === "done"}
              letterMs={120}
              className="-mt-[clamp(4px,0.8dvh,12px)] text-[clamp(3.6rem,13.5dvh,7.8rem)] leading-none"
            />
          </div>

          <motion.p
            className="relative z-[1] -mt-[clamp(4px,0.8dvh,10px)] font-script text-[clamp(1.35rem,3.4dvh,2.25rem)] leading-none text-silver-deep"
            initial={{ opacity: 0, y: 6 }}
            animate={phase === "done" ? { opacity: 1, y: 0 } : { opacity: 0, y: 6 }}
            transition={{ duration: 0.65, ease }}
          >
            {event.supporting}
          </motion.p>

          <motion.div
            className="relative z-[1] flex w-full flex-col items-center gap-[clamp(5px,1dvh,11px)]"
            initial={{ opacity: 0, y: 10 }}
            animate={phase === "done" ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
            transition={{ duration: 0.75, delay: 0.1, ease }}
          >
            <SilverFlourish className="h-[clamp(28px,5dvh,44px)] w-[min(92%,320px)] drop-shadow-[0_6px_12px_rgba(70,85,105,0.22)]" />

            <p className="silver-foil font-display text-[clamp(1.35rem,3.8dvh,2.35rem)] font-semibold uppercase tracking-[0.28em]">
              {event.announcement}
            </p>

            <div className="mt-1 text-center">
              <p className="font-display text-[clamp(12px,1.55dvh,15px)] font-semibold uppercase tracking-[0.28em] text-ink">
                {event.date}
              </p>
              <p className="mt-1.5 font-display text-[clamp(11px,1.35dvh,13px)] font-medium uppercase tracking-[0.24em] text-mist">
                {event.venue} · {event.location}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setDetailsOpen(true)}
              className="mt-1 inline-flex min-h-[48px] items-center justify-center rounded-full border border-silver/60 bg-[linear-gradient(110deg,#ffffff_0%,#c8d1dc_45%,#ffffff_100%)] px-7 font-display text-[10px] font-bold uppercase tracking-[0.34em] text-ink shadow-[0_12px_28px_-14px_rgba(50,65,85,0.5)] transition hover:scale-[1.02] active:scale-[0.99]"
            >
              Fill in details
            </button>
          </motion.div>
        </motion.div>
      </section>

      <DetailsModal open={detailsOpen} onClose={() => setDetailsOpen(false)} />
    </>
  );
}
