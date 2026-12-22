import { useEffect, useRef, useState } from "react";
import { ArrowRight, MapPin, Ticket } from "@phosphor-icons/react";
import { cx } from "../ui/Primitives.jsx";
import { EventArt } from "../orbit/EventArt.jsx";
import { GoingStack, SaveButton } from "../orbit/EventCards.jsx";
import { dayWord, isLive, priceText, timeText } from "../orbit/format.js";

const STEP_MS = 7000;

// The big picture at the top of Home: up to five events, one at a time, moving
// on by themselves every seven seconds (held while the pointer is on it, and
// while the tab is hidden). The list beside it shows what is next and lets you
// jump; the bar under the current one fills as its time runs.
export function Spotlight({ events, onOpen, registeredIds = [] }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [cycle, setCycle] = useState(0); // restarts the progress bar
  const timer = useRef(null);
  const count = events.length;
  const activeIndex = Math.min(index, count - 1);
  const current = events[activeIndex];

  useEffect(() => {
    if (count < 2 || paused) return undefined;
    timer.current = setTimeout(() => {
      if (document.hidden) { setCycle((c) => c + 1); return; }
      setIndex((i) => (i + 1) % count);
      setCycle((c) => c + 1);
    }, STEP_MS);
    return () => clearTimeout(timer.current);
  }, [index, paused, count, cycle]);

  // Coming back from a pause starts the current slide's time again, so the
  // bar and the timer agree.
  const wasPaused = useRef(false);
  useEffect(() => {
    if (wasPaused.current && !paused) setCycle((c) => c + 1);
    wasPaused.current = paused;
  }, [paused]);

  if (!current) return null;
  const go = (i) => { setIndex(i); setCycle((c) => c + 1); };
  const registered = registeredIds.includes(current.id);
  const price = priceText(current);

  return (
    <section
      className="relative isolate grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px] reveal"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      aria-roledescription="carousel"
      aria-label="Featured events"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 opacity-10 blur-[56px] dark:opacity-20 sm:blur-[72px]"
      >
        {events.map((event, i) => (
          <EventArt
            key={event.id}
            event={event}
            plain
            className={cx("absolute inset-0 transition-opacity duration-700 ease-out", i === activeIndex ? "opacity-100" : "opacity-0")}
          />
        ))}
      </div>
      <div className="relative h-[440px] overflow-hidden rounded-[28px] bg-[#111113] sm:h-[480px] lg:h-[520px]">
        {events.map((e, i) => (
          <div
            key={e.id}
            className={cx("absolute inset-0 transition-opacity duration-700 ease-out", i === activeIndex ? "opacity-100" : "opacity-0")}
            aria-hidden={i !== activeIndex}
          >
            <EventArt
              event={e}
              plain
              eager={i === 0}
              className="absolute inset-0"
              imgClassName={cx(i === activeIndex && "animate-kenburns")}
              key={i === activeIndex ? `on-${cycle}` : "off"}
            />
          </div>
        ))}
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-black/10" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/45 to-transparent" />

        <div className="absolute left-5 right-5 top-5 flex items-center justify-between sm:left-7 sm:right-7 sm:top-7">
          <span className="inline-flex h-8 items-center gap-2 rounded-full bg-white/12 px-3.5 text-[12px] font-semibold text-white backdrop-blur-md ring-1 ring-white/15">
            <span className="h-1.5 w-1.5 rounded-full bg-accent" />
            Featured at MUJ
          </span>
          <SaveButton event={current} />
        </div>

        <div key={current.id} className="absolute inset-x-5 bottom-5 sm:inset-x-7 sm:bottom-7">
          <div className="flex flex-wrap items-center gap-2 animate-slide-up">
            {isLive(current) ? (
              <span className="inline-flex h-7 items-center gap-1.5 rounded-full bg-accent px-3 text-[12px] font-bold text-white">
                <span className="h-1.5 w-1.5 animate-blink rounded-full bg-white" />Live now
              </span>
            ) : (
              <span className="inline-flex h-7 items-center rounded-full bg-white px-3 text-[12px] font-bold text-[#111113]">
                {dayWord(current.startsAt)} · {timeText(current.startsAt)}
              </span>
            )}
            <span className="inline-flex h-7 items-center rounded-full bg-white/12 px-3 text-[12px] font-semibold text-white backdrop-blur-md ring-1 ring-white/15">
              {current.category}
            </span>
            {current.host && <span className="text-[12.5px] font-medium text-white/75">by {current.host}</span>}
          </div>
          <h2 className="mt-3 max-w-[16ch] font-display text-[38px] font-bold leading-[0.98] tracking-[-0.035em] text-white animate-slide-up sm:text-[52px] lg:text-[62px]"
            style={{ animationDelay: "60ms" }}>
            {current.title}
          </h2>
          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-3 animate-slide-up" style={{ animationDelay: "120ms" }}>
            {current.where && (
              <span className="inline-flex items-center gap-1.5 text-[14px] font-medium text-white/85">
                <MapPin size={16} weight="fill" />{current.where}
              </span>
            )}
            <GoingStack event={current} light />
          </div>
          <div className="mt-5 flex flex-wrap items-center gap-2.5 animate-slide-up" style={{ animationDelay: "180ms" }}>
            <button type="button" onClick={() => onOpen?.(current)}
              className="inline-flex h-12 items-center gap-2 rounded-full bg-white px-6 text-[14.5px] font-bold text-[#111113] transition-[transform,background-color] hover:bg-white/90 active:scale-[0.97]">
              <Ticket size={18} weight="fill" />
              {registered ? "View your pass" : price === "Free" ? "Get a free pass" : price ? `Passes from ${price}` : "See the event"}
            </button>
            <button type="button" onClick={() => onOpen?.(current)}
              className="inline-flex h-12 items-center gap-2 rounded-full bg-white/12 px-5 text-[14.5px] font-semibold text-white ring-1 ring-white/20 backdrop-blur-md transition-colors hover:bg-white/20">
              Details <ArrowRight size={16} weight="bold" />
            </button>
          </div>
        </div>

        {/* Phones: dots instead of the list. */}
        <div className="absolute right-5 top-[64px] flex gap-1.5 lg:hidden">
          {events.map((e, i) => (
            <button key={e.id} type="button" onClick={() => go(i)} aria-label={`Show ${e.title}`}
              className={cx("h-1.5 rounded-full transition-all duration-300", i === activeIndex ? "w-6 bg-white" : "w-1.5 bg-white/45")} />
          ))}
        </div>
      </div>

      <ol className="hidden flex-col gap-2 lg:flex">
        {events.map((e, i) => {
          const on = i === activeIndex;
          return (
            <li key={e.id} className="flex-1">
              <button
                type="button"
                onClick={() => go(i)}
                aria-current={on ? "true" : undefined}
                className={cx(
                  "group/sp relative flex h-full w-full items-center gap-3.5 overflow-hidden rounded-[22px] p-2.5 text-left transition-colors duration-300",
                  on ? "bg-bg-raised shadow-[0_0_0_1px_rgb(var(--line))]" : "hover:bg-bg-raised/60"
                )}
              >
                <EventArt event={e} plain className="h-[68px] w-[68px] shrink-0 rounded-2xl" />
                <span className="min-w-0 flex-1">
                  <span className={cx("block text-[11px] font-bold uppercase tracking-[0.12em]", on ? "text-accent" : "text-ink-3")}>
                    {dayWord(e.startsAt)}
                  </span>
                  <span className={cx("mt-0.5 block font-display text-[15.5px] font-semibold leading-tight line-clamp-2", on ? "text-ink" : "text-ink-2")}>
                    {e.title}
                  </span>
                </span>
                {on && count > 1 && (
                  <span className="absolute inset-x-3 bottom-1.5 h-[3px] overflow-hidden rounded-full bg-line">
                    <span
                      key={`${index}-${cycle}`}
                      className="block h-full origin-left rounded-full bg-accent"
                      style={{ animation: `progress ${STEP_MS}ms linear both`, animationPlayState: paused ? "paused" : "running" }}
                    />
                  </span>
                )}
              </button>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
