import { Heart, MapPin, Ticket } from "@phosphor-icons/react";
import { cx } from "../ui/Primitives.jsx";
import { useStarredEvents } from "../../utils/starredEvents.js";
import { EventArt } from "./EventArt.jsx";
import {
  compact, dateBadge, dayWord, fillRatio, isLive, priceText, spotsLeft, timeText, whenLine,
} from "./format.js";

const FACE_TONES = ["#F04E23", "#1B45D8", "#0F6E58", "#F3C33C", "#FF8DBB", "#6B5BD6", "#141416"];
const LETTERS = "AKRSMNPTVDJH";

// A few small faces and "312 going". The faces are initials, not photos: the
// count is real, who is going is not shown to other students.
export function GoingStack({ event, className, light = false }) {
  if (!event?.going) return null;
  const seed = [...String(event.id)].reduce((n, c) => n + c.charCodeAt(0), 0);
  const faces = [0, 1, 2].map((i) => ({
    bg: FACE_TONES[(seed + i * 3) % FACE_TONES.length],
    letter: LETTERS[(seed + i * 5) % LETTERS.length],
  }));
  return (
    <span className={cx("inline-flex items-center gap-2", className)}>
      <span className="flex -space-x-1.5">
        {faces.map((f, i) => (
          <span
            key={i}
            className={cx("grid h-5 w-5 place-items-center rounded-full text-[9px] font-bold text-white ring-2",
              light ? "ring-black/40" : "ring-bg-raised")}
            style={{ background: f.bg }}
          >
            {f.letter}
          </span>
        ))}
      </span>
      <span className={cx("text-xs font-semibold tabular", light ? "text-white/85" : "text-ink-2")}>
        {compact(event.going)} going
      </span>
    </span>
  );
}

export function SaveButton({ event, className, tone = "glass" }) {
  const { isStarred, toggleStar } = useStarredEvents();
  const on = isStarred(event.id);
  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={on ? `Remove ${event.title} from saved` : `Save ${event.title}`}
      onClick={(e) => { e.stopPropagation(); e.preventDefault(); toggleStar(event); }}
      className={cx(
        "grid h-9 w-9 place-items-center rounded-full transition-[transform,background-color,color] duration-200 active:scale-90",
        tone === "glass"
          ? "bg-black/35 text-white backdrop-blur-md hover:bg-black/55"
          : "bg-bg-sunken text-ink hover:bg-line",
        on && "text-accent",
        className
      )}
    >
      <Heart size={18} weight={on ? "fill" : "bold"} className={cx(on && "animate-heart")} />
    </button>
  );
}

export function DateBadge({ date, className }) {
  const b = dateBadge(date);
  return (
    <span className={cx("flex w-12 flex-col items-center overflow-hidden rounded-xl bg-white text-[#111113] shadow-sm", className)}>
      <span className="w-full bg-accent py-[3px] text-center text-[9.5px] font-bold tracking-[0.12em] text-white">{b.top}</span>
      <span className="font-display text-[22px] font-bold leading-[26px] tabular">{b.big}</span>
    </span>
  );
}

function StatusChip({ event }) {
  const left = spotsLeft(event);
  if (isLive(event)) {
    return (
      <span className="inline-flex h-6 items-center gap-1.5 rounded-full bg-accent px-2.5 text-[11px] font-bold text-white">
        <span className="h-1.5 w-1.5 animate-blink rounded-full bg-white" />Live now
      </span>
    );
  }
  if (left != null && left > 0 && fillRatio(event) >= 0.75) {
    return <span className="inline-flex h-6 items-center rounded-full bg-accent px-2.5 text-[11px] font-bold text-white">{left} spots left</span>;
  }
  const word = dayWord(event.startsAt);
  if (word === "Tonight" || word === "Today" || word === "Tomorrow") {
    return <span className="inline-flex h-6 items-center rounded-full bg-white px-2.5 text-[11px] font-bold text-[#111113]">{word}</span>;
  }
  return null;
}

// The poster card used in every sideways row.
export function TallEventCard({ event, onOpen, registered, index = 0, width = "w-[232px] sm:w-[256px]" }) {
  const price = priceText(event);
  return (
    <article className={cx("group/card relative shrink-0 snap-start reveal", width)} style={{ "--i": Math.min(index, 8) }}>
      <button type="button" onClick={() => onOpen?.(event)} className="block w-full text-left" aria-label={event.title}>
        <span className="relative block aspect-[4/5] overflow-hidden rounded-[22px] bg-bg-sunken shadow-[0_0_0_1px_rgb(var(--line))]">
          <EventArt
            event={event}
            className="absolute inset-0"
            imgClassName="transition-transform duration-[900ms] ease-out group-hover/card:scale-[1.06]"
          />
          <span className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/55 to-transparent" />
          <DateBadge date={event.startsAt} className="absolute left-3 top-3" />
          <span className="absolute bottom-3 left-3 right-3 flex items-center gap-1.5">
            {registered ? (
              <span className="inline-flex h-6 items-center gap-1 rounded-full bg-white px-2.5 text-[11px] font-bold text-[#111113]">
                <Ticket size={12} weight="fill" />You're going
              </span>
            ) : <StatusChip event={event} />}
            {price && (
              <span className="ml-auto inline-flex h-6 items-center rounded-full bg-black/45 px-2.5 text-[11px] font-bold text-white backdrop-blur-md">
                {price}
              </span>
            )}
          </span>
        </span>
        <span className="mt-3 block px-0.5">
          <span className="block font-display text-[17px] font-semibold leading-snug tracking-[-0.01em] text-ink line-clamp-2">
            {event.title}
          </span>
          <span className="mt-1 flex items-center gap-1 text-[13px] text-ink-2">
            <span className="truncate">{timeText(event.startsAt) || event.when}</span>
            {event.where && <><span className="text-ink-3">·</span><span className="truncate">{event.where}</span></>}
          </span>
          <GoingStack event={event} className="mt-2" />
        </span>
      </button>
      <SaveButton event={event} className="absolute right-3 top-3" />
    </article>
  );
}

// A landscape card with the words on the photo, for the first row.
export function WideEventCard({ event, onOpen, registered, index = 0 }) {
  const price = priceText(event);
  return (
    <article className="group/card relative w-[300px] shrink-0 snap-start reveal sm:w-[380px]" style={{ "--i": Math.min(index, 8) }}>
      <button
        type="button"
        onClick={() => onOpen?.(event)}
        className="relative block aspect-[16/11] w-full overflow-hidden rounded-[22px] bg-bg-sunken text-left shadow-[0_0_0_1px_rgb(var(--line))]"
        aria-label={event.title}
      >
        <EventArt event={event} plain className="absolute inset-0" imgClassName="transition-transform duration-[900ms] ease-out group-hover/card:scale-[1.06]" />
        <span className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
        <DateBadge date={event.startsAt} className="absolute left-4 top-4" />
        <span className="absolute inset-x-4 bottom-4 block">
          <span className="mb-2 flex items-center gap-1.5">
            {registered ? (
              <span className="inline-flex h-6 items-center gap-1 rounded-full bg-white px-2.5 text-[11px] font-bold text-[#111113]">
                <Ticket size={12} weight="fill" />You're going
              </span>
            ) : <StatusChip event={event} />}
            {price && <span className="inline-flex h-6 items-center rounded-full bg-white/15 px-2.5 text-[11px] font-bold text-white backdrop-blur-md">{price}</span>}
          </span>
          <span className="block font-display text-[22px] font-semibold leading-[1.1] tracking-[-0.02em] text-white line-clamp-2">{event.title}</span>
          <span className="mt-1.5 flex items-center justify-between gap-3">
            <span className="truncate text-[13px] text-white/80">{whenLine(event)}{event.where ? ` · ${event.where}` : ""}</span>
          </span>
        </span>
      </button>
      <SaveButton event={event} className="absolute right-4 top-4" />
    </article>
  );
}

// A slim row: for lists by day and the "your plans" column.
export function EventListRow({ event, onOpen, registered, trailing }) {
  return (
    <button
      type="button"
      onClick={() => onOpen?.(event)}
      className="group/row flex w-full items-center gap-3.5 rounded-2xl p-2 text-left transition-colors hover:bg-bg-sunken"
    >
      <EventArt event={event} plain className="h-14 w-14 shrink-0 rounded-xl" />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[14.5px] font-semibold text-ink">{event.title}</span>
        <span className="mt-0.5 flex items-center gap-1 truncate text-[12.5px] text-ink-2">
          {timeText(event.startsAt) || event.when}
          {event.where && <><span className="text-ink-3">·</span><MapPin size={12} className="shrink-0" />{event.where}</>}
        </span>
      </span>
      {trailing ?? (registered
        ? <span className="shrink-0 rounded-full bg-accent-wash px-2.5 py-1 text-[11px] font-bold text-accent">Going</span>
        : priceText(event) && <span className="shrink-0 text-[12.5px] font-semibold text-ink-2">{priceText(event)}</span>)}
    </button>
  );
}
