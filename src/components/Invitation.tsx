import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { event } from "@/lib/event";
import { Logo } from "./ui/Logo";

const ease = [0.22, 1, 0.36, 1] as const;

function TypeGold({
  src,
  alt,
  className,
  letters,
  start,
  letterMs = 120,
}: {
  src: string;
  alt: string;
  className?: string;
  letters: number;
  start: boolean;
  letterMs?: number;
}) {
  const reduce = useReducedMotion();
  const [shown, setShown] = useState(reduce ? letters : 0);

  useEffect(() => {
    if (!start) {
      setShown(reduce ? letters : 0);
      return;
    }
    if (reduce) {
      setShown(letters);
      return;
    }
    setShown(0);
    const timers: number[] = [];
    for (let i = 1; i <= letters; i++) {
      timers.push(window.setTimeout(() => setShown(i), i * letterMs));
    }
    return () => timers.forEach(clearTimeout);
  }, [start, letters, letterMs, reduce]);

  const progress = shown / letters;

  return (
    <div className={`relative overflow-hidden ${className ?? ""}`}>
      <img
        src={src}
        alt={alt}
        className="block h-full w-auto max-w-none select-none object-contain object-left [filter:drop-shadow(0_14px_24px_rgba(110,78,26,0.42))]"
        style={{
          clipPath: `inset(0 ${Math.max(0, (1 - progress) * 100)}% 0 0)`,
          WebkitClipPath: `inset(0 ${Math.max(0, (1 - progress) * 100)}% 0 0)`,
        }}
        draggable={false}
      />
      {start && shown < letters ? (
        <span
          aria-hidden
          className="absolute top-[14%] bottom-[14%] w-[2px] rounded-full bg-gold-deep/85 shadow-[0_0_8px_rgba(198,161,91,0.8)]"
          style={{ left: `calc(${progress * 100}% - 1px)` }}
        />
      ) : null}
    </div>
  );
}

export function Invitation({
  reveal,
  typewrite,
}: {
  reveal: boolean;
  typewrite: boolean;
}) {
  const details = [event.date, event.time, event.venue, event.location].filter(Boolean) as string[];
  const [phase, setPhase] = useState<"idle" | "gelli" | "forty" | "done">("idle");

  useEffect(() => {
    if (!typewrite) {
      setPhase("idle");
      return;
    }
    setPhase("gelli");
    const toForty = window.setTimeout(() => setPhase("forty"), 5 * 110 + 160);
    const toDone = window.setTimeout(() => setPhase("done"), 5 * 110 + 160 + 2 * 130 + 180);
    return () => {
      clearTimeout(toForty);
      clearTimeout(toDone);
    };
  }, [typewrite]);

  return (
    <section className="relative z-10 box-border flex h-[100dvh] max-h-[100dvh] items-stretch justify-center overflow-hidden p-[clamp(12px,2.6vw,22px)]">
      <motion.div
        className="relative flex h-full w-full max-w-[780px] flex-col items-center justify-center gap-[clamp(6px,1.2dvh,14px)] overflow-hidden rounded-[28px] border border-gold/45 bg-[linear-gradient(165deg,rgba(255,253,248,0.92)_0%,rgba(250,244,232,0.86)_45%,rgba(236,220,180,0.76)_100%)] px-[clamp(14px,4vw,36px)] py-[clamp(12px,2.4dvh,28px)] shadow-[0_30px_70px_-28px_rgba(110,78,26,0.45),inset_0_1px_0_rgba(255,255,255,0.85)] backdrop-blur-[3px]"
        initial={{ opacity: 0, scale: 0.97 }}
        animate={reveal ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.97 }}
        transition={{ duration: 0.9, ease }}
      >
        <span aria-hidden className="pointer-events-none absolute inset-[10px] rounded-[20px] border border-gold/30 sm:inset-[14px]" />
        <span aria-hidden className="pointer-events-none absolute inset-[16px] rounded-[16px] border border-gold/12 sm:inset-[20px]" />

        <div className="relative z-[1] w-[clamp(78px,11.5dvh,128px)]">
          <Logo priority className="drop-shadow-[0_14px_28px_rgba(110,78,26,0.4)]" />
        </div>

        <p className="relative z-[1] font-display text-[clamp(9px,1.2dvh,12px)] font-semibold uppercase tracking-[0.42em] text-gold-deep">
          {event.sectionLabel}
        </p>

        {/* Tight brand lockup — almost no gap under the invite line */}
        <div className="relative z-[1] -mt-[clamp(2px,0.4dvh,6px)] flex w-full flex-col items-center">
          <TypeGold
            src="/images/gelli-gold-type.png"
            alt="GELLI"
            letters={5}
            start={phase !== "idle"}
            letterMs={110}
            className="mx-auto h-[clamp(86px,16.5dvh,168px)] max-w-full"
          />
          <TypeGold
            src="/images/forty-gold.png"
            alt="40"
            letters={2}
            start={phase === "forty" || phase === "done"}
            letterMs={130}
            className="mx-auto -mt-[clamp(10px,1.8dvh,20px)] h-[clamp(96px,18dvh,176px)]"
          />
        </div>

        <motion.p
          className="relative z-[1] -mt-[clamp(6px,1dvh,12px)] font-script text-[clamp(1.35rem,3.5dvh,2.3rem)] leading-none text-gold-deep [text-shadow:0_1px_0_rgba(255,255,255,0.9)]"
          initial={{ opacity: 0, y: 6 }}
          animate={phase === "done" ? { opacity: 1, y: 0 } : { opacity: 0, y: 6 }}
          transition={{ duration: 0.65, ease }}
        >
          Forty years of grace
        </motion.p>

        <motion.div
          className="relative z-[1] flex w-full flex-col items-center gap-[clamp(6px,1.1dvh,12px)]"
          initial={{ opacity: 0, y: 10 }}
          animate={phase === "done" ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
          transition={{ duration: 0.75, delay: 0.12, ease }}
        >
          <img
            src="/images/gold-flourish.png"
            alt=""
            className="h-[clamp(40px,7.2dvh,72px)] w-auto max-w-[92%] select-none object-contain [filter:drop-shadow(0_8px_14px_rgba(110,78,26,0.3))]"
            draggable={false}
          />
          <img
            src="/images/save-the-date-gold.png"
            alt={event.announcement}
            className="h-[clamp(52px,9.2dvh,92px)] w-auto max-w-full select-none object-contain [filter:drop-shadow(0_12px_22px_rgba(110,78,26,0.4))]"
            draggable={false}
          />

          {details.length ? (
            <p className="font-display text-[clamp(10px,1.3dvh,13px)] font-semibold uppercase tracking-[0.26em] text-ink">
              {details.join(" · ")}
            </p>
          ) : null}

          <p className="font-serif text-[clamp(0.95rem,1.6dvh,1.15rem)] italic text-ink/75">
            An extraordinary celebration awaits
          </p>
        </motion.div>
      </motion.div>
    </section>
  );
}
