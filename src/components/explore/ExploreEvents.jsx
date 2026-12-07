import { useMemo, useState } from "react";
import { MagnifyingGlass, X } from "@phosphor-icons/react";
import { cx } from "../ui/Primitives.jsx";
import { Screen } from "../ui/Layout.jsx";
import { ScrollRow } from "../orbit/ScrollRow.jsx";
import { TallEventCard, WideEventCard } from "../orbit/EventCards.jsx";
import { Marquee } from "../orbit/Marquee.jsx";
import { VIBES, cleanDesc, isPast, longDate, sortByStart } from "../orbit/format.js";

const RANGES = [
  { key: "all", label: "Any time" },
  { key: "today", label: "Today" },
  { key: "weekend", label: "This weekend" },
  { key: "week", label: "Next 7 days" },
];

function inRange(e, range) {
  if (range === "all") return true;
  if (!e.startsAt) return false;
  const now = new Date();
  const start = new Date(now); start.setHours(0, 0, 0, 0);
  const t = e.startsAt.getTime();
  if (range === "today") return e.startsAt.toDateString() === now.toDateString();
  if (range === "week") return t - now.getTime() < 7 * 86400e3;
  // the coming Friday evening to Sunday night (or this one, if we are in it)
  const day = now.getDay();
  const toFri = day === 0 ? -2 : day === 6 ? -1 : 5 - day;
  const fri = new Date(start); fri.setDate(start.getDate() + toFri); fri.setHours(16);
  const mon = new Date(start); mon.setDate(start.getDate() + toFri + 3); mon.setHours(0);
  return t >= fri.getTime() && t < mon.getTime();
}

export function ExploreEvents({ events, registeredIds = [], onOpen, showingSamples }) {
  const [vibe, setVibe] = useState("all");
  const [range, setRange] = useState("all");
  const [query, setQuery] = useState("");

  const upcoming = useMemo(() => sortByStart(events).filter((e) => !isPast(e)), [events]);
  const vibes = useMemo(() => VIBES.map((v) => ({ ...v, list: upcoming.filter(v.match) })).filter((v) => v.list.length > 0), [upcoming]);

  const q = query.trim().toLowerCase();
  const filtering = vibe !== "all" || range !== "all" || q;
  const results = useMemo(() => {
    const v = VIBES.find((x) => x.key === vibe);
    return upcoming.filter((e) =>
      (!v || v.match(e)) && inRange(e, range)
      && (!q || [e.title, e.where, e.host, e.category, cleanDesc(e)].some((x) => x?.toLowerCase().includes(q))));
  }, [upcoming, vibe, range, q]);

  const byDay = useMemo(() => {
    const groups = [];
    for (const e of results) {
      const key = e.startsAt ? e.startsAt.toDateString() : "tba";
      const last = groups[groups.length - 1];
      if (last && last.key === key) last.list.push(e);
      else groups.push({ key, date: e.startsAt, list: [e] });
    }
    return groups;
  }, [results]);

  const reset = () => { setVibe("all"); setRange("all"); setQuery(""); };
  const trending = [...upcoming].sort((a, b) => (b.going || 0) - (a.going || 0)).slice(0, 10);

  return (
    <Screen className="orbit-bleed">
      {/* Hero: the photo runs under the floating rail and the phone bar. */}
      <section className="relative h-[520px] overflow-hidden bg-[#111113] sm:h-[560px]">
        <img src="/events/explore-muj.webp" alt="" className="absolute inset-0 h-full w-full object-cover animate-kenburns" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/25 to-black/80" />
        <div className="relative mx-auto flex h-full max-w-[1400px] flex-col justify-end px-5 pb-10 sm:px-8 lg:pl-[124px] lg:pr-10">
          <p className="text-[12px] font-bold uppercase tracking-[0.16em] text-white/75 reveal">Manipal University Jaipur</p>
          <h1 className="mt-2 font-display text-[56px] font-bold leading-[0.88] tracking-[-0.045em] text-white reveal sm:text-[88px] lg:text-[112px]" style={{ "--i": 1 }}>
            Explore MUJ
          </h1>
          <p className="mt-4 max-w-[46ch] text-[16px] text-white/80 reveal" style={{ "--i": 2 }}>
            Fests, gigs, workshops and late nights. {upcoming.length} things coming up on campus{showingSamples ? " (samples for now)" : ""}.
          </p>
          <label className="mt-6 flex h-14 w-full max-w-[560px] items-center gap-3 rounded-full bg-white/95 px-5 text-[#111113] shadow-poster backdrop-blur reveal" style={{ "--i": 3 }}>
            <MagnifyingGlass size={20} weight="bold" className="shrink-0 opacity-60" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search events, venues, clubs"
              aria-label="Search events"
              className="h-full min-w-0 flex-1 bg-transparent text-[15px] font-medium outline-none placeholder:text-black/45"
            />
            {query && (
              <button type="button" onClick={() => setQuery("")} aria-label="Clear search" className="grid h-8 w-8 place-items-center rounded-full hover:bg-black/5">
                <X size={16} weight="bold" />
              </button>
            )}
          </label>
        </div>
      </section>

      <div className="sticky top-[76px] z-20 border-b border-line bg-bg/85 backdrop-blur-xl lg:top-0 lg:pl-[84px]">
        <div className="no-scrollbar mx-auto flex max-w-[1400px] items-center gap-2 overflow-x-auto px-5 py-3 sm:px-8 lg:px-10"
>
          <Chip on={vibe === "all"} onClick={() => setVibe("all")} count={upcoming.length}>Everything</Chip>
          {vibes.map((v) => (
            <Chip key={v.key} on={vibe === v.key} onClick={() => setVibe(vibe === v.key ? "all" : v.key)} count={v.list.length}>{v.label}</Chip>
          ))}
          <span className="mx-1 h-6 w-px shrink-0 bg-line" />
          {RANGES.slice(1).map((r) => (
            <Chip key={r.key} on={range === r.key} onClick={() => setRange(range === r.key ? "all" : r.key)} quiet>{r.label}</Chip>
          ))}
        </div>
      </div>

      <div className="mx-auto max-w-[1400px] pb-28 pt-10 lg:pl-[84px] lg:pb-16">
        {!filtering && (
          <>
            <ScrollRow id="xp-trending" eyebrow="Most people going" title="Trending at MUJ">
              {trending.map((e, i) => (
                <WideEventCard key={e.id} event={e} index={i} onOpen={onOpen} registered={registeredIds.includes(e.id)} />
              ))}
            </ScrollRow>
            {vibes.map((v) => (
              <ScrollRow key={v.key} id={`xp-${v.key}`} title={v.label} count={v.list.length} className="mt-14">
                {v.list.map((e, i) => (
                  <TallEventCard key={e.id} event={e} index={i} onOpen={onOpen} registered={registeredIds.includes(e.id)} />
                ))}
              </ScrollRow>
            ))}
            <Marquee events={upcoming.slice(3)} onOpen={onOpen} className="mt-16" />
          </>
        )}

        <section className={cx("px-5 sm:px-8 lg:px-10", filtering ? "" : "mt-16")} aria-labelledby="xp-all">
          <div className="flex items-end justify-between gap-4">
            <h2 id="xp-all" className="font-display text-[30px] font-bold leading-none tracking-[-0.025em] text-ink">
              {filtering ? `${results.length} ${results.length === 1 ? "event" : "events"}` : "Everything, by date"}
            </h2>
            {filtering && (
              <button type="button" onClick={reset} className="h-10 rounded-full px-4 text-[13px] font-semibold text-ink-2 hover:bg-bg-sunken hover:text-ink">
                Clear filters
              </button>
            )}
          </div>

          {results.length === 0 ? (
            <div className="mt-6 grid place-items-center rounded-[28px] bg-bg-raised px-6 py-16 text-center shadow-[0_0_0_1px_rgb(var(--line))]">
              <p className="font-display text-[24px] font-bold text-ink">Nothing matches that yet</p>
              <p className="mt-2 max-w-[38ch] text-[14px] text-ink-2">Try another day or a different kind of night out.</p>
              <button type="button" onClick={reset} className="mt-5 h-11 rounded-full bg-solid px-5 text-[14px] font-bold text-solid-ink hover:bg-solid-press">
                Show everything
              </button>
            </div>
          ) : (
            byDay.map((g) => (
              <div key={g.key} className="mt-10">
                <h3 className="z-10 -mx-1 mb-4 lg:sticky lg:top-[66px] flex items-baseline gap-3 bg-bg/90 px-1 py-2 backdrop-blur">
                  <span className="font-display text-[19px] font-bold text-ink">{longDate(g.date)}</span>
                  <span className="text-[13px] font-semibold text-ink-3">{g.list.length} {g.list.length === 1 ? "event" : "events"}</span>
                </h3>
                <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
                  {g.list.map((e, i) => (
                    <TallEventCard key={e.id} event={e} index={i} width="w-full" onOpen={onOpen} registered={registeredIds.includes(e.id)} />
                  ))}
                </div>
              </div>
            ))
          )}
        </section>
      </div>
    </Screen>
  );
}

function Chip({ on, onClick, children, count, quiet }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={on}
      className={cx(
        "inline-flex h-10 shrink-0 items-center gap-2 rounded-full px-4 text-[13.5px] font-semibold transition-[background-color,color,transform] duration-200 active:scale-95",
        on ? "bg-solid text-solid-ink" : quiet ? "text-ink-2 hover:bg-bg-sunken hover:text-ink" : "bg-bg-raised text-ink shadow-[0_0_0_1px_rgb(var(--line))] hover:bg-bg-sunken"
      )}
    >
      {children}
      {count != null && <span className={cx("text-[12px] tabular", on ? "opacity-60" : "text-ink-3")}>{count}</span>}
    </button>
  );
}
