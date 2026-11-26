import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Entrance } from "./Entrance";
import { Invitation } from "./Invitation";
import { MusicToggle } from "./MusicToggle";
import { Atmosphere } from "./ui/Atmosphere";

type Phase = "gate" | "entering" | "site";

export function Experience() {
  const [phase, setPhase] = useState<Phase>("gate");

  useEffect(() => {
    if (new URLSearchParams(window.location.search).has("skip")) setPhase("site");
  }, []);

  useEffect(() => {
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = "";
      document.body.style.overflow = "";
    };
  }, []);

  return (
    <>
      <Atmosphere />

      <motion.main
        className="relative z-10 h-[100dvh] overflow-hidden"
        initial={false}
        animate={{
          scale: phase === "gate" ? 1.06 : 1,
          opacity: phase === "gate" ? 0.55 : 1,
        }}
        transition={{ duration: 2.8, ease: [0.22, 1, 0.36, 1] }}
      >
        <Invitation reveal={phase !== "gate"} typewrite={phase === "site"} />
      </motion.main>

      {phase !== "site" ? (
        <Entrance onReveal={() => setPhase("entering")} onDone={() => setPhase("site")} />
      ) : null}

      {phase !== "gate" ? <MusicToggle /> : null}
    </>
  );
}
