import { useEffect, useState } from "react";
import { event } from "@/lib/event";
import { isMuted, onMuteChange, toggleMute } from "@/lib/music";

export function MusicToggle() {
  const [muted, setMuted] = useState(isMuted);

  useEffect(() => onMuteChange(setMuted), []);

  return (
    <button
      type="button"
      onClick={() => setMuted(toggleMute())}
      aria-label={muted ? "Unmute music" : "Mute music"}
      title={muted ? "Unmute" : event.music.title}
      className="fixed bottom-[max(14px,env(safe-area-inset-bottom))] right-[max(14px,env(safe-area-inset-right))] z-40 flex h-12 w-12 items-center justify-center rounded-full border border-silver/50 bg-[#fbfcfe]/88 shadow-[0_14px_30px_-14px_rgba(50,65,85,0.45)] backdrop-blur-md transition hover:border-silver/75"
    >
      <span className="absolute inset-[3px] overflow-hidden rounded-full">
        <img src={event.logoMark} alt="" className="h-full w-full object-contain p-1.5 opacity-90" />
      </span>
      <span
        aria-hidden
        className="absolute -bottom-0.5 -right-0.5 flex h-5 w-5 items-center justify-center rounded-full border border-silver/40 bg-ivory text-silver-deep"
      >
        {muted ? (
          <svg viewBox="0 0 24 24" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M11 5L6 9H3v6h3l5 4V5z" />
            <path d="M16 9l5 5M21 9l-5 5" />
          </svg>
        ) : (
          <svg viewBox="0 0 24 24" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M11 5L6 9H3v6h3l5 4V5z" />
            <path d="M15.5 8.5a5 5 0 010 7" />
          </svg>
        )}
      </span>
    </button>
  );
}
