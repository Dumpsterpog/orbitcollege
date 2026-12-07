import { cx } from "../ui/Primitives.jsx";
import { dayWord } from "./format.js";

function Glyph() {
  return (
    <svg width="26" height="26" viewBox="0 0 26 26" className="shrink-0 text-accent" aria-hidden="true">
      <ellipse cx="13" cy="13" rx="12" ry="5" fill="none" stroke="currentColor" strokeWidth="2" transform="rotate(-24 13 13)" />
      <circle cx="13" cy="13" r="5" fill="currentColor" />
    </svg>
  );
}

// A band of what is coming up, sliding by. Pauses under the pointer; stands
// still for anyone who asked their device for less motion (see index.css).
export function Marquee({ events, onOpen, className }) {
  const items = events.slice(0, 10);
  if (items.length < 3) return null;
  const run = (copy) => items.map((e) => (
    <button
      key={`${copy}-${e.id}`}
      type="button"
      tabIndex={copy ? -1 : 0}
      aria-hidden={copy ? true : undefined}
      onClick={() => onOpen?.(e)}
      className="flex shrink-0 items-center gap-5 pr-5 transition-colors hover:text-accent"
    >
      <span className="whitespace-nowrap">
        {e.title}
        <span className="ml-3 font-sans text-[13px] font-bold uppercase tracking-[0.14em] text-ink-3">{dayWord(e.startsAt)}</span>
      </span>
      <Glyph />
    </button>
  ));
  return (
    <div className={cx("group/mq relative overflow-hidden border-y border-line py-5", className)}
      style={{ maskImage: "linear-gradient(90deg, transparent, #000 6%, #000 94%, transparent)" }}>
      <div className="flex w-max animate-marquee font-display text-[30px] font-bold tracking-[-0.025em] text-ink group-hover/mq:[animation-play-state:paused] sm:text-[38px]">
        {run(0)}{run(1)}
      </div>
    </div>
  );
}
