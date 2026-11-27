import { event } from "@/lib/event";

export function Logo({
  className = "",
  priority = false,
}: {
  className?: string;
  priority?: boolean;
}) {
  return (
    <img
      src={event.logo}
      alt={event.title}
      width={900}
      height={900}
      decoding="async"
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : "auto"}
      className={`block h-auto w-full select-none object-contain drop-shadow-[0_12px_36px_rgba(60,75,95,0.28)] ${className}`}
      draggable={false}
    />
  );
}
