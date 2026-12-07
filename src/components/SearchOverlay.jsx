import { useMemo, useState } from "react";
import { ArrowElbowDownLeft, MagnifyingGlass, SealCheck, X } from "@phosphor-icons/react";
import { CATEGORIES } from "../data/constants.js";
import { communityTrendScore } from "../utils/helpers.js";
import { Icon, cx } from "./ui/Primitives.jsx";
import { Screen } from "./ui/Layout.jsx";
import { EventArt } from "./orbit/EventArt.jsx";
import { ClubMark } from "./orbit/ClubCard.jsx";
import { compact, isPast, sortByStart, whenLine } from "./orbit/format.js";

// Search across events and clubs at once. Arrow keys move through the
// results, Enter opens one, Escape goes back.
export function SearchOverlay({ communities = [], events = [], onOpen, onOpenEvent, onClose }) {
  const [q, setQ] = useState("");
  const [cursor, setCursor] = useState(0);
  const query = q.trim().toLowerCase();

  const upcoming = useMemo(() => sortByStart(events).filter((e) => !isPast(e)), [events]);
  const hits = useMemo(() => {
    if (!query) return { events: [], clubs: [] };
    const has = (...xs) => xs.some((x) => x && String(x).toLowerCase().includes(query));
    return {
      events: upcoming.filter((e) => has(e.title, e.category, e.where, e.host, e.desc)).slice(0, 8),
      clubs: communities.filter((c) => has(c.name, c.category, c.desc)).slice(0, 10),
    };
  }, [query, upcoming, communities]);
  const flat = [...hits.events.map((e) => ({ kind: "event", item: e })), ...hits.clubs.map((c) => ({ kind: "club", item: c }))];

  const popular = useMemo(() => [...communities].sort((a, b) => communityTrendScore(b) - communityTrendScore(a)).slice(0, 6), [communities]);
  const topics = CATEGORIES.filter((c) => communities.some((x) => x.category === c.name) || events.some((x) => x.category === c.name));

  const open = (row) => {
    if (!row) return;
    if (row.kind === "event") onOpenEvent?.(row.item);
    else { onOpen?.(row.item); }
  };

  const onKeyDown = (e) => {
    if (e.key === "Escape") return onClose();
    if (!flat.length) return undefined;
    if (e.key === "ArrowDown") { e.preventDefault(); setCursor((i) => (i + 1) % flat.length); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setCursor((i) => (i - 1 + flat.length) % flat.length); }
    else if (e.key === "Enter") { e.preventDefault(); open(flat[Math.min(cursor, flat.length - 1)]); }
    return undefined;
  };

  const rowClass = (i) => cx("flex w-full items-center gap-3.5 rounded-2xl p-2.5 text-left transition-colors",
    i === cursor ? "bg-bg-sunken" : "hover:bg-bg-sunken");

  return (
    <Screen>
      <div className="mx-auto w-full max-w-[760px] px-5 pb-20 pt-6 sm:px-8 lg:pt-14">
        <div className="flex items-center justify-between">
          <h1 className="font-display text-[40px] font-bold leading-none tracking-[-0.04em] text-ink">Search</h1>
          <button type="button" onClick={onClose} aria-label="Close search"
            className="grid h-11 w-11 place-items-center rounded-full text-ink hover:bg-bg-sunken">
            <X size={20} weight="bold" />
          </button>
        </div>

        <label className="mt-6 flex h-16 items-center gap-3 rounded-[22px] bg-bg-raised px-5 shadow-[0_0_0_1px_rgb(var(--line))] focus-within:shadow-[0_0_0_2px_rgb(var(--ink))]">
          <MagnifyingGlass size={22} weight="bold" className="shrink-0 text-ink-2" />
          <input
            autoFocus
            value={q}
            onChange={(e) => { setQ(e.target.value); setCursor(0); }}
            onKeyDown={onKeyDown}
            placeholder="Events, clubs, venues, topics"
            aria-label="Search Orbit"
            className="h-full min-w-0 flex-1 bg-transparent text-[17px] font-medium text-ink outline-none placeholder:text-ink-3"
          />
          {q && (
            <button type="button" onClick={() => setQ("")} aria-label="Clear" className="grid h-8 w-8 place-items-center rounded-full hover:bg-bg-sunken">
              <X size={15} weight="bold" />
            </button>
          )}
        </label>

        {!query ? (
          <>
            <p className="mt-8 text-[11px] font-bold uppercase tracking-[0.14em] text-ink-3">Browse by topic</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {topics.map((c) => (
                <button key={c.name} type="button" onClick={() => setQ(c.name)}
                  className="inline-flex h-10 items-center gap-2 rounded-full bg-bg-raised px-4 text-[13.5px] font-semibold text-ink shadow-[0_0_0_1px_rgb(var(--line))] hover:bg-bg-sunken">
                  <Icon name={c.msr} size={15} className="text-ink-2" />{c.name}
                </button>
              ))}
            </div>

            {upcoming.length > 0 && (
              <>
                <p className="mt-10 text-[11px] font-bold uppercase tracking-[0.14em] text-ink-3">Coming up</p>
                <div className="mt-2">
                  {upcoming.slice(0, 4).map((e) => (
                    <button key={e.id} type="button" onClick={() => onOpenEvent?.(e)} className="flex w-full items-center gap-3.5 rounded-2xl p-2.5 text-left hover:bg-bg-sunken">
                      <EventArt event={e} plain className="h-14 w-14 shrink-0 rounded-xl" />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[15px] font-semibold text-ink">{e.title}</span>
                        <span className="block truncate text-[13px] text-ink-2">{whenLine(e)}{e.where ? ` · ${e.where}` : ""}</span>
                      </span>
                    </button>
                  ))}
                </div>
              </>
            )}

            {popular.length > 0 && (
              <>
                <p className="mt-8 text-[11px] font-bold uppercase tracking-[0.14em] text-ink-3">Popular clubs</p>
                <div className="mt-2 grid gap-1 sm:grid-cols-2">
                  {popular.map((c) => (
                    <button key={c.id} type="button" onClick={() => onOpen?.(c)} className="flex items-center gap-3 rounded-2xl p-2.5 text-left hover:bg-bg-sunken">
                      <ClubMark club={c} size={44} />
                      <span className="min-w-0">
                        <span className="flex items-center gap-1.5">
                          <span className="truncate text-[14.5px] font-semibold text-ink">{c.name}</span>
                          {c.official && <SealCheck size={14} weight="fill" className="shrink-0 text-accent" />}
                        </span>
                        <span className="block truncate text-[12.5px] text-ink-2">{c.category} · {compact(c.members)} members</span>
                      </span>
                    </button>
                  ))}
                </div>
              </>
            )}
          </>
        ) : flat.length === 0 ? (
          <div className="mt-12 text-center">
            <p className="font-display text-[24px] font-bold text-ink">Nothing for “{q.trim()}”</p>
            <p className="mt-2 text-[14px] text-ink-2">Try a club name, a venue or a topic like Music.</p>
          </div>
        ) : (
          <div className="mt-6">
            {hits.events.length > 0 && (
              <>
                <p className="px-2.5 text-[11px] font-bold uppercase tracking-[0.14em] text-ink-3">Events · {hits.events.length}</p>
                <div className="mt-1">
                  {hits.events.map((e, i) => (
                    <button key={e.id} type="button" onClick={() => open({ kind: "event", item: e })} onMouseEnter={() => setCursor(i)} className={rowClass(i)}>
                      <EventArt event={e} plain className="h-14 w-14 shrink-0 rounded-xl" />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[15px] font-semibold text-ink">{e.title}</span>
                        <span className="block truncate text-[13px] text-ink-2">{whenLine(e)}{e.where ? ` · ${e.where}` : ""}</span>
                      </span>
                      {i === cursor && <ArrowElbowDownLeft size={16} className="text-ink-3" />}
                    </button>
                  ))}
                </div>
              </>
            )}
            {hits.clubs.length > 0 && (
              <>
                <p className="mt-5 px-2.5 text-[11px] font-bold uppercase tracking-[0.14em] text-ink-3">Clubs · {hits.clubs.length}</p>
                <div className="mt-1">
                  {hits.clubs.map((c, k) => {
                    const i = hits.events.length + k;
                    return (
                      <button key={c.id} type="button" onClick={() => open({ kind: "club", item: c })} onMouseEnter={() => setCursor(i)} className={rowClass(i)}>
                        <ClubMark club={c} size={56} />
                        <span className="min-w-0 flex-1">
                          <span className="flex items-center gap-1.5">
                            <span className="truncate text-[15px] font-semibold text-ink">{c.name}</span>
                            {c.official && <SealCheck size={14} weight="fill" className="shrink-0 text-accent" />}
                          </span>
                          <span className="block truncate text-[13px] text-ink-2">{c.category} · {compact(c.members)} members</span>
                        </span>
                        {i === cursor && <ArrowElbowDownLeft size={16} className="text-ink-3" />}
                      </button>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </Screen>
  );
}
