import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { submitGuestDetails } from "@/lib/supabase";

type Props = {
  open: boolean;
  onClose: () => void;
};

export function DetailsModal({ open, onClose }: Props) {
  const titleId = useId();
  const nameRef = useRef<HTMLInputElement>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [status, setStatus] = useState<"idle" | "saving" | "done" | "error">("idle");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    setStatus("idle");
    setError("");
    const t = window.setTimeout(() => nameRef.current?.focus(), 280);
    return () => window.clearTimeout(t);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !phone.trim() || status === "saving") return;
    setStatus("saving");
    setError("");
    try {
      await submitGuestDetails({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
      });
      setStatus("done");
      setName("");
      setEmail("");
      setPhone("");
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "Could not save. Please try again.");
    }
  };

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          className="fixed inset-0 z-[80] flex items-end justify-center p-4 sm:items-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.28 }}
        >
          <button
            type="button"
            aria-label="Close"
            className="absolute inset-0 bg-[#1c222b]/45 backdrop-blur-[3px]"
            onClick={onClose}
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            className="relative z-[1] w-full max-w-[420px] overflow-hidden rounded-[24px] border border-silver/50 bg-[linear-gradient(165deg,#ffffff_0%,#f4f6f9_55%,#e8edf3_100%)] p-6 shadow-[0_30px_70px_-24px_rgba(40,55,75,0.55)] sm:p-8"
            initial={{ opacity: 0, y: 28, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 18, scale: 0.97 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          >
            <button
              type="button"
              onClick={onClose}
              className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full border border-silver/40 text-silver-deep transition hover:bg-silver-soft/60"
              aria-label="Close details form"
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>

            {status === "done" ? (
              <div className="py-8 text-center">
                <p className="font-display text-[11px] font-semibold uppercase tracking-[0.38em] text-silver-deep">
                  Received
                </p>
                <p className="mt-3 font-script text-[2.4rem] leading-none text-ink">Thank you</p>
                <p className="mt-3 font-serif text-base italic text-mist">We have your details.</p>
                <button
                  type="button"
                  onClick={onClose}
                  className="mt-8 inline-flex min-h-[48px] items-center justify-center rounded-full border border-silver/55 bg-[linear-gradient(110deg,#f8fafc,#c9d1dc_45%,#f8fafc)] px-8 font-display text-[11px] font-bold uppercase tracking-[0.32em] text-ink shadow-[0_10px_24px_-12px_rgba(60,75,95,0.45)]"
                >
                  Close
                </button>
              </div>
            ) : (
              <form onSubmit={submit} className="space-y-5">
                <div className="pr-8 text-center sm:text-left">
                  <p
                    id={titleId}
                    className="font-display text-[11px] font-semibold uppercase tracking-[0.38em] text-silver-deep"
                  >
                    Your details
                  </p>
                  <p className="mt-2 font-serif text-lg text-ink/80">Name, email, and phone</p>
                </div>

                <label className="block">
                  <span className="font-display text-[10px] font-semibold uppercase tracking-[0.28em] text-mist">
                    Name
                  </span>
                  <input
                    ref={nameRef}
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    autoComplete="name"
                    className="mt-1.5 h-12 w-full border-b border-silver/55 bg-transparent px-1 font-serif text-lg text-ink outline-none transition focus:border-silver-deep"
                  />
                </label>

                <label className="block">
                  <span className="font-display text-[10px] font-semibold uppercase tracking-[0.28em] text-mist">
                    Email
                  </span>
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    autoComplete="email"
                    className="mt-1.5 h-12 w-full border-b border-silver/55 bg-transparent px-1 font-serif text-lg text-ink outline-none transition focus:border-silver-deep"
                  />
                </label>

                <label className="block">
                  <span className="font-display text-[10px] font-semibold uppercase tracking-[0.28em] text-mist">
                    Phone
                  </span>
                  <input
                    required
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    autoComplete="tel"
                    className="mt-1.5 h-12 w-full border-b border-silver/55 bg-transparent px-1 font-serif text-lg text-ink outline-none transition focus:border-silver-deep"
                  />
                </label>

                {status === "error" ? (
                  <p className="font-display text-[10px] font-semibold uppercase tracking-[0.2em] text-red-700">
                    {error}
                  </p>
                ) : null}

                <button
                  type="submit"
                  disabled={status === "saving"}
                  className="inline-flex min-h-[52px] w-full items-center justify-center rounded-full border border-silver/60 bg-[linear-gradient(110deg,#f8fafc_0%,#c5ceda_42%,#f8fafc_100%)] font-display text-[11px] font-bold uppercase tracking-[0.34em] text-ink shadow-[0_14px_30px_-14px_rgba(60,75,95,0.5)] transition enabled:hover:scale-[1.015] disabled:opacity-70"
                >
                  {status === "saving" ? "Saving…" : "Submit"}
                </button>
              </form>
            )}
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
