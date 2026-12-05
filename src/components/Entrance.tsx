import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { event } from "@/lib/event";
import { preloadMusic, settleMusic, startMusic } from "@/lib/music";
import { Atmosphere } from "./ui/Atmosphere";
import { Logo } from "./ui/Logo";

type Stage = "idle" | "pulse" | "part" | "open" | "flood";
const ORDER: Stage[] = ["idle", "pulse", "part", "open", "flood"];
const reached = (s: Stage, t: Stage) => ORDER.indexOf(s) >= ORDER.indexOf(t);

const EASE = [0.22, 1, 0.36, 1] as const;
const DOOR = [0.65, 0, 0.2, 1] as const;

const STAR =
  "M12 0C12.9 7.6 16.4 11.1 24 12 16.4 12.9 12.9 16.4 12 24 11.1 16.4 7.6 12.9 0 12 7.6 11.1 11.1 7.6 12 0Z";

const SPARKS: [number, number, number, number][] = [
  [-26, -16, 16, 0.12],
  [22, -22, 12, 0.35],
  [30, 6, 18, 0.22],
  [-32, 12, 11, 0.5],
  [-8, 28, 14, 0.65],
  [12, 26, 16, 0.42],
  [34, -6, 10, 0.8],
];

const LINEN =
  "repeating-linear-gradient(0deg,rgba(90,110,130,0.04) 0 1px,transparent 1px 3px),repeating-linear-gradient(90deg,rgba(90,110,130,0.04) 0 1px,transparent 1px 3px)";

const SILVER =
  "linear-gradient(115deg,#6b7685 0%,#e8edf4 16%,#8a95a5 32%,#ffffff 48%,#9aa5b4 64%,#dfe5ed 80%,#5a6574 100%)";

function DoorFace({ side }: { side: "left" | "right" }) {
  const left = side === "left";
  return (
    <div className={`absolute inset-0 overflow-hidden ${left ? "" : "-scale-x-100"}`}>
      <div
        className="absolute inset-0"
        style={{
          background: `${LINEN},linear-gradient(90deg,#e8edf3 0%,#fbfcfe 38%,#f2f5f9 78%,#d9e0e9 100%)`,
        }}
      >
        <div
          className="absolute inset-0 opacity-70"
          style={{
            backgroundImage: SILVER,
            backgroundSize: "240% 240%",
            WebkitMaskImage:
              "radial-gradient(circle at 100% 20%,#000 0 1px,transparent 1.5px),radial-gradient(circle at 100% 50%,#000 0 1px,transparent 1.5px),radial-gradient(circle at 100% 80%,#000 0 1px,transparent 1.5px)",
            maskImage:
              "radial-gradient(circle at 100% 20%,#000 0 1px,transparent 1.5px),radial-gradient(circle at 100% 50%,#000 0 1px,transparent 1.5px),radial-gradient(circle at 100% 80%,#000 0 1px,transparent 1.5px)",
            WebkitMaskSize: "42px 42px",
            maskSize: "42px 42px",
          }}
        />
        <div className="absolute inset-y-[14px] left-[14px] right-0 border-y border-l border-silver/75 sm:inset-y-6 sm:left-6" />
        <div className="absolute inset-y-[22px] left-[22px] right-0 border-y border-l border-silver/30 sm:inset-y-9 sm:left-9" />
        <div className="absolute inset-y-[18%] right-[14%] w-[9%] bg-[linear-gradient(180deg,#6b7685,#e8edf4_28%,#8a95a5_52%,#ffffff_72%,#5a6574)] shadow-[0_0_22px_rgba(140,155,175,0.35)]" />
        <div className="absolute inset-y-[24%] left-[16%] right-[30%] border border-silver/35 bg-[linear-gradient(180deg,rgba(255,255,255,0.55),rgba(200,210,222,0.2))]" />
        <div className="absolute right-[8%] top-1/2 h-[16%] w-[16%] -translate-y-1/2 rounded-full border border-silver/70 bg-[radial-gradient(circle_at_35%_30%,#ffffff,#d5dbe4_55%,#9aa5b4)] shadow-[0_10px_28px_-10px_rgba(50,65,85,0.5)]" />
        <div className="absolute inset-y-0 right-0 w-[3px] bg-[linear-gradient(180deg,#8a95a5,#e8edf4_30%,#6b7685_60%,#dfe5ed)]" />
        <div className="absolute inset-y-0 right-0 w-[14%] bg-gradient-to-l from-[#5a6574]/12 to-transparent" />
        <div className="light-sweep absolute inset-y-0 left-0 w-2/3 bg-[linear-gradient(90deg,rgba(255,255,255,0),rgba(255,255,255,0.55),rgba(255,255,255,0))]" />
      </div>
    </div>
  );
}

function Seal({ glow }: { glow: boolean }) {
  return (
    <div className="relative aspect-square w-full">
      <span className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_35%_28%,#ffffff_0%,#eef2f7_48%,#c8d1dc_100%)] shadow-[0_28px_60px_-22px_rgba(50,65,85,0.55),inset_0_1px_0_rgba(255,255,255,0.95)]" />
      <span className="absolute inset-[5px] rounded-full border-[1.5px] border-silver" />
      <span className="absolute inset-[11px] rounded-full border border-silver/40" />
      <span className="absolute inset-[16%] rounded-full bg-[radial-gradient(circle_at_40%_35%,#ffffff,#e8edf3)] shadow-[inset_0_2px_6px_rgba(70,85,105,0.18)]" />
      <span className="absolute inset-0 flex items-center justify-center p-[18%]">
        <Logo priority className="drop-shadow-[0_8px_18px_rgba(50,65,85,0.28)]" />
      </span>
      <motion.span
        className="absolute -inset-[28%] rounded-full bg-[radial-gradient(closest-side,rgba(255,255,255,0.95),rgba(170,185,205,0.35)_55%,transparent)]"
        initial={false}
        animate={{ opacity: glow ? 1 : 0, scale: glow ? 1.12 : 0.7 }}
        transition={{ duration: 0.55 }}
      />
    </div>
  );
}

export function Entrance({
  onReveal,
  onDone,
}: {
  onReveal: () => void;
  onDone: () => void;
}) {
  const reduce = useReducedMotion();
  const [stage, setStage] = useState<Stage>("idle");
  const timers = useRef<number[]>([]);

  useEffect(() => {
    const list = timers.current;
    const warm = () => preloadMusic();
    if (document.readyState === "complete") warm();
    else window.addEventListener("load", warm, { once: true });
    return () => {
      list.forEach(clearTimeout);
      window.removeEventListener("load", warm);
    };
  }, []);

  const later = (fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  };

  const k = reduce ? 0.35 : 1;
  const idle = stage === "idle";
  const pulsed = reached(stage, "pulse");
  const parted = reached(stage, "part");
  const open = reached(stage, "open");
  const flood = stage === "flood";
  const doorAngle = open ? 112 : parted ? 7 : 0;

  const begin = () => {
    if (!idle) return;
    void startMusic(3.2);
    setStage("pulse");
    later(() => setStage("part"), 900 * k);
    later(() => setStage("open"), 1700 * k);
    later(() => {
      setStage("flood");
      onReveal();
      settleMusic(2.2);
    }, 4200 * k);
    later(onDone, 6400 * k);
  };

  return (
    <motion.div
      className="fixed inset-0 z-50 overflow-hidden"
      initial={false}
      animate={{ opacity: flood ? 0 : 1 }}
      transition={{ duration: 1.35 * k, delay: flood ? 0.55 * k : 0, ease: "easeInOut" }}
      style={{ pointerEvents: flood ? "none" : "auto" }}
      onClick={begin}
      role="button"
      tabIndex={0}
      aria-label={event.tapLabel}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          begin();
        }
      }}
    >
      <Atmosphere />

      <motion.div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-[46%] h-[130vmax] w-[130vmax] -translate-x-1/2 -translate-y-1/2 rounded-full"
        style={{
          background:
            "repeating-conic-gradient(from 0deg, rgba(140,155,175,0) 0deg, rgba(230,238,248,0.55) 2.2deg, rgba(140,155,175,0) 4.5deg, rgba(140,155,175,0) 12deg)",
          WebkitMaskImage:
            "radial-gradient(closest-side,#000 5%,rgba(0,0,0,0.5) 24%,transparent 58%)",
          maskImage:
            "radial-gradient(closest-side,#000 5%,rgba(0,0,0,0.5) 24%,transparent 58%)",
        }}
        initial={false}
        animate={{
          opacity: flood ? 0 : pulsed ? 0.8 : 0,
          rotate: pulsed ? 36 : 0,
          scale: open ? 1.3 : pulsed ? 1 : 0.55,
        }}
        transition={{
          opacity: { duration: 1.2 * k },
          rotate: { duration: 12 * k, ease: "linear" },
          scale: { duration: 2.2 * k, ease: EASE },
        }}
      />

      <motion.div
        className="absolute inset-0"
        style={{ perspective: "min(1400px, 160vw)", perspectiveOrigin: "50% 48%" }}
        initial={false}
        animate={{ scale: open ? 1.14 : pulsed ? 1.03 : 1 }}
        transition={{ duration: open ? 3.8 * k : 1.6 * k, ease: DOOR }}
      >
        {(["left", "right"] as const).map((side) => {
          const left = side === "left";
          return (
            <motion.div
              key={side}
              className={`preserve-3d absolute inset-y-0 w-[calc(50%+2px)] ${left ? "left-0" : "right-0"}`}
              style={{ transformOrigin: left ? "0% 50%" : "100% 50%" }}
              initial={false}
              animate={{
                rotateY: left ? -doorAngle : doorAngle,
                x: open ? (left ? "-3%" : "3%") : 0,
              }}
              transition={{
                duration: open ? 3.4 * k : 0.95 * k,
                delay: open ? (left ? 0 : 0.07 * k) : 0,
                ease: DOOR,
              }}
            >
              <div className="backface-hidden absolute inset-0 shadow-[0_0_50px_rgba(50,65,85,0.2)]">
                <DoorFace side={side} />
              </div>
              <div
                className="backface-hidden absolute inset-0"
                style={{
                  transform: "rotateY(180deg)",
                  background: `${LINEN},linear-gradient(270deg,#f7f9fc,#dce3ec)`,
                  boxShadow: "inset 0 0 0 1px rgba(160,175,195,0.35)",
                }}
              />
              <motion.div
                className="pointer-events-none absolute inset-0 bg-[#1c222b]"
                style={{ transform: "translateZ(1px)" }}
                initial={false}
                animate={{ opacity: open ? 0.22 : 0 }}
                transition={{ duration: 2 * k }}
              />
            </motion.div>
          );
        })}
      </motion.div>

      <motion.div
        aria-hidden
        className="pointer-events-none absolute inset-y-0 left-1/2 w-[clamp(56px,13vw,160px)] -translate-x-1/2 bg-[linear-gradient(90deg,transparent,rgba(220,230,240,0.55)_30%,#ffffff_50%,rgba(220,230,240,0.55)_70%,transparent)]"
        initial={false}
        animate={
          flood
            ? { opacity: [1, 1, 0], scaleX: [1, 11, 16] }
            : open
              ? { opacity: 1, scaleX: 1.35 }
              : parted
                ? { opacity: 0.9, scaleX: 1 }
                : { opacity: 0, scaleX: 0.12 }
        }
        transition={flood ? { duration: 2.2 * k, ease: "easeOut" } : { duration: 1 * k }}
      >
        <span className="absolute inset-y-0 left-1/2 w-[2px] -translate-x-1/2 bg-white shadow-[0_0_26px_8px_rgba(230,238,248,0.95)]" />
      </motion.div>

      {SPARKS.map(([x, y, size, delay], i) => (
        <motion.svg
          key={i}
          viewBox="0 0 24 24"
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-1/2 text-silver [filter:drop-shadow(0_0_6px_rgba(180,195,215,0.9))]"
          style={{
            width: size,
            height: size,
            marginLeft: `calc(${x}vmin - ${size / 2}px)`,
            marginTop: `calc(${y}vmin - ${size / 2}px)`,
          }}
          initial={false}
          animate={
            pulsed && !flood
              ? { opacity: [0, 1, 0.25, 1, 0], scale: [0, 1.2, 0.8, 1.05, 0], rotate: [0, 70] }
              : { opacity: 0, scale: 0 }
          }
          transition={{ duration: 2.2 * k, delay: delay * k, ease: "easeInOut" }}
        >
          <path d={STAR} fill="currentColor" />
        </motion.svg>
      ))}

      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-6">
        <motion.div
          className="relative w-[clamp(150px,42vw,240px)]"
          initial={false}
          animate={
            flood
              ? { opacity: 0, scale: 1.35, y: -24 }
              : open
                ? { opacity: 0.2, scale: 1.08, y: -8 }
                : pulsed
                  ? { opacity: 1, scale: [1, 1.08, 1.03], y: 0 }
                  : { opacity: 1, scale: 1, y: 0 }
          }
          transition={{ duration: flood ? 1.1 * k : 1 * k, ease: EASE }}
        >
          {idle ? (
            <>
              <span className="pulse-ring absolute -inset-[12%] rounded-full border border-silver/65" />
              <span className="pulse-ring absolute -inset-[12%] rounded-full border border-silver/40 [animation-delay:1.4s]" />
            </>
          ) : null}
          <div className={idle && !reduce ? "breathe" : undefined}>
            <Seal glow={pulsed} />
          </div>
        </motion.div>

        <motion.div
          className="mt-[clamp(28px,6dvh,52px)] text-center"
          initial={false}
          animate={{ opacity: idle ? 1 : 0, y: idle ? 0 : 10 }}
          transition={{ duration: idle ? 1.1 : 0.4 }}
        >
          <p className="flex items-center justify-center gap-3 font-display text-[13px] font-bold uppercase tracking-[0.42em] text-silver-deep [text-shadow:0_1px_0_rgba(255,255,255,0.9)] sm:gap-4 sm:text-[15px]">
            <span className="h-[1.5px] w-8 bg-gradient-to-r from-transparent to-silver-deep sm:w-12" />
            {event.tapLabel}
            <span className="h-[1.5px] w-8 bg-gradient-to-l from-transparent to-silver-deep sm:w-12" />
          </p>
        </motion.div>
      </div>

      <motion.div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,#ffffff_0%,#eef3f8_42%,#c5d0dc_72%,transparent_100%)]"
        initial={false}
        animate={flood ? { opacity: [0, 0.92, 0] } : { opacity: 0 }}
        transition={{ duration: 2.4 * k, times: [0, 0.32, 1], ease: "easeInOut" }}
      />
    </motion.div>
  );
}
