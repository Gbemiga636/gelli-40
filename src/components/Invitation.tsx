import { useEffect, useMemo, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { event } from "@/lib/event";
import { Logo } from "./ui/Logo";
import { DetailsModal } from "./DetailsModal";

const ease = [0.22, 1, 0.36, 1] as const;
const TARGET = new Date("2027-03-20T17:00:00-04:00").getTime();

function useCountdown(active: boolean) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!active) return;
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [active]);

  return useMemo(() => {
    const diff = Math.max(0, TARGET - now);
    const days = Math.floor(diff / 86_400_000);
    const hours = Math.floor((diff % 86_400_000) / 3_600_000);
    const mins = Math.floor((diff % 3_600_000) / 60_000);
    const secs = Math.floor((diff % 60_000) / 1000);
    return { days, hours, mins, secs };
  }, [now]);
}

/** Clearer layered chrome type — extruded shadow + mid + live foil face */
function Chrome3D({
  text,
  className,
  start,
  letterMs = 95,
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
  const display = visible || "\u00A0";

  return (
    <div
      className={`chrome-3d relative inline-flex items-center justify-center font-hero font-medium leading-none tracking-[0.04em] ${className ?? ""}`}
      aria-label={text}
    >
      <span aria-hidden className="chrome-3d-depth select-none">
        {display}
      </span>
      <span aria-hidden className="chrome-3d-mid select-none">
        {display}
      </span>
      <span className="chrome-3d-face relative select-none">{display}</span>
      {writing ? (
        <span
          aria-hidden
          className="chrome-caret ml-[3px] inline-block h-[0.78em] w-[3px] translate-y-[0.08em] rounded-full"
        />
      ) : null}
    </div>
  );
}

function DrawnFlourish({ show }: { show: boolean }) {
  return (
    <svg viewBox="0 0 360 56" className="h-[clamp(32px,5.5dvh,52px)] w-[min(88%,340px)]" fill="none" aria-hidden>
      <motion.path
        d="M12 28c42-20 84-20 126 0s84 20 126 0 72-18 84-6"
        stroke="url(#flourGrad)"
        strokeWidth="1.6"
        strokeLinecap="round"
        initial={{ pathLength: 0, opacity: 0 }}
        animate={show ? { pathLength: 1, opacity: 1 } : { pathLength: 0, opacity: 0 }}
        transition={{ duration: 1.2, ease }}
      />
      <motion.path
        d="M156 28h48M172 18l10 10-10 10M188 18l-10 10 10 10"
        stroke="url(#flourGrad)"
        strokeWidth="1.35"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: 0, opacity: 0 }}
        animate={show ? { pathLength: 1, opacity: 1 } : { pathLength: 0, opacity: 0 }}
        transition={{ duration: 0.9, delay: 0.35, ease }}
      />
      <defs>
        <linearGradient id="flourGrad" x1="0" y1="0" x2="360" y2="0">
          <stop offset="0%" stopColor="#9aa5b4" stopOpacity="0.1" />
          <stop offset="35%" stopColor="#f4f7fb" />
          <stop offset="55%" stopColor="#7a8696" />
          <stop offset="100%" stopColor="#9aa5b4" stopOpacity="0.1" />
        </linearGradient>
      </defs>
    </svg>
  );
}

function Countdown({ show }: { show: boolean }) {
  const { days, hours, mins, secs } = useCountdown(show);
  const cells = [
    { label: "Days", value: days },
    { label: "Hrs", value: hours },
    { label: "Min", value: mins },
    { label: "Sec", value: secs },
  ];

  return (
    <motion.div
      className="grid w-full max-w-[420px] grid-cols-4 gap-2 sm:gap-3"
      initial={{ opacity: 0, y: 14 }}
      animate={show ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
      transition={{ duration: 0.8, delay: 0.15, ease }}
    >
      {cells.map((c) => (
        <div key={c.label} className="relative text-center">
          <div className="rounded-[14px] border border-white/55 bg-white/25 px-1 py-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.75)] backdrop-blur-[6px] sm:py-2.5">
            <p className="font-hero text-[clamp(1.15rem,3.4dvh,1.85rem)] leading-none tracking-wide text-ink tabular-nums">
              {String(c.value).padStart(2, "0")}
            </p>
            <p className="mt-1 font-display text-[8px] font-semibold uppercase tracking-[0.28em] text-mist sm:text-[9px]">
              {c.label}
            </p>
          </div>
        </div>
      ))}
    </motion.div>
  );
}

export function Invitation({
  reveal,
  typewrite,
}: {
  reveal: boolean;
  typewrite: boolean;
}) {
  const reduce = useReducedMotion();
  const [phase, setPhase] = useState<"idle" | "gelli" | "forty" | "done">("idle");
  const [detailsOpen, setDetailsOpen] = useState(false);

  useEffect(() => {
    if (!typewrite) {
      setPhase("idle");
      return;
    }
    setPhase("gelli");
    const toForty = window.setTimeout(() => setPhase("forty"), 5 * 90 + 120);
    const toDone = window.setTimeout(() => setPhase("done"), 5 * 90 + 120 + 2 * 110 + 140);
    return () => {
      clearTimeout(toForty);
      clearTimeout(toDone);
    };
  }, [typewrite]);

  const live = phase === "done";

  return (
    <>
      <section className="relative z-10 box-border flex h-[100dvh] max-h-[100dvh] items-center justify-center overflow-hidden px-[clamp(14px,4vw,28px)] py-[clamp(10px,2dvh,20px)]">
        {/* Soft spotlight behind the lockup — not a card */}
        <motion.div
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-[42%] h-[min(78vmax,820px)] w-[min(78vmax,820px)] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.72)_0%,rgba(230,238,248,0.35)_42%,transparent_68%)]"
          initial={{ opacity: 0, scale: 0.85 }}
          animate={reveal ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.85 }}
          transition={{ duration: 1.4, ease }}
        />
        <motion.div
          aria-hidden
          className="invite-sheen pointer-events-none absolute inset-x-[8%] top-[18%] h-[42%] rounded-full opacity-70"
          initial={{ opacity: 0 }}
          animate={reveal ? { opacity: 0.7 } : { opacity: 0 }}
        />

        <motion.div
          className="relative z-[1] flex w-full max-w-[720px] flex-col items-center"
          initial={{ opacity: 0, y: 18 }}
          animate={reveal ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }}
          transition={{ duration: 1, ease }}
        >
          <motion.div
            className="w-[clamp(84px,12dvh,132px)]"
            initial={{ opacity: 0, scale: 0.88, rotate: -4 }}
            animate={
              reveal
                ? { opacity: 1, scale: 1, rotate: 0 }
                : { opacity: 0, scale: 0.88, rotate: -4 }
            }
            transition={{ duration: 1.05, ease }}
          >
            <Logo priority className="drop-shadow-[0_18px_36px_rgba(55,70,90,0.28)]" />
          </motion.div>

          <motion.div
            className="mt-[clamp(4px,1dvh,12px)] flex w-full flex-col items-center"
            animate={!reduce && live ? { y: [0, -3, 0] } : { y: 0 }}
            transition={live ? { duration: 5.5, repeat: Infinity, ease: "easeInOut" } : undefined}
          >
            <Chrome3D
              text="GELLI"
              start={phase !== "idle"}
              letterMs={90}
              className="text-[clamp(3.6rem,14dvh,8rem)]"
            />
            <Chrome3D
              text="40"
              start={phase === "forty" || phase === "done"}
              letterMs={110}
              className="-mt-[clamp(6px,1.2dvh,16px)] text-[clamp(4.2rem,16dvh,9rem)]"
            />
          </motion.div>

          <motion.p
            className="mt-[clamp(2px,0.6dvh,8px)] font-script text-[clamp(1.45rem,3.6dvh,2.4rem)] leading-none text-silver-deep"
            initial={{ opacity: 0, y: 8 }}
            animate={live ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 }}
            transition={{ duration: 0.7, ease }}
          >
            {event.supporting}
          </motion.p>

          <div className="mt-[clamp(4px,1dvh,10px)]">
            <DrawnFlourish show={live} />
          </div>

          <motion.p
            className="mt-[clamp(2px,0.5dvh,8px)] font-display text-[clamp(1.05rem,2.8dvh,1.55rem)] font-semibold uppercase tracking-[0.42em] text-ink"
            initial={{ opacity: 0, letterSpacing: "0.55em" }}
            animate={
              live
                ? { opacity: 1, letterSpacing: "0.42em" }
                : { opacity: 0, letterSpacing: "0.55em" }
            }
            transition={{ duration: 0.9, delay: 0.05, ease }}
          >
            <span className="chrome-title">{event.announcement}</span>
          </motion.p>

          <motion.div
            className="mt-[clamp(8px,1.4dvh,14px)] text-center"
            initial={{ opacity: 0, y: 10 }}
            animate={live ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
            transition={{ duration: 0.75, delay: 0.12, ease }}
          >
            <p className="font-hero text-[clamp(1.35rem,3.2dvh,2rem)] font-medium tracking-[0.02em] text-ink">
              {event.date}
            </p>
            <p className="mt-1.5 font-display text-[clamp(11px,1.4dvh,13px)] font-semibold uppercase tracking-[0.32em] text-mist">
              {event.venue} · {event.location}
            </p>
          </motion.div>

          <div className="mt-[clamp(12px,2dvh,20px)] w-full flex justify-center">
            <Countdown show={live} />
          </div>

          <motion.button
            type="button"
            onClick={() => setDetailsOpen(true)}
            className="group relative mt-[clamp(14px,2.2dvh,22px)] inline-flex min-h-[52px] items-center justify-center overflow-hidden rounded-full border border-silver/55 px-8 font-display text-[10px] font-bold uppercase tracking-[0.36em] text-ink shadow-[0_16px_34px_-16px_rgba(45,60,80,0.55)]"
            initial={{ opacity: 0, y: 12 }}
            animate={live ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
            transition={{ duration: 0.75, delay: 0.22, ease }}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.98 }}
          >
            <span
              aria-hidden
              className="absolute inset-0 bg-[linear-gradient(110deg,#ffffff_0%,#c5ceda_42%,#ffffff_100%)]"
            />
            <span
              aria-hidden
              className="btn-sheen absolute inset-y-0 -left-1/3 w-1/3 bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.75),transparent)]"
            />
            <span className="relative">Fill in details</span>
          </motion.button>
        </motion.div>
      </section>

      <DetailsModal open={detailsOpen} onClose={() => setDetailsOpen(false)} />
    </>
  );
}
