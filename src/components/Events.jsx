import { useState, useMemo, useEffect, useRef } from "react";
import { CATEGORIES } from "../data/constants.js";
import { Screen } from "./ui/Layout.jsx";
import { Icon, cx } from "./ui/Primitives.jsx";
import { CampusCalendar } from "./events/Calendar.jsx";
import { EventAvailability } from "./events/EventAvailability.jsx";
import { ExploreHero } from "./events/ExploreHero.jsx";
import { HomeView } from "./events/HomeView.jsx";
import { ExploreRows } from "./events/ExploreRows.jsx";
import { isDemoOpen, isRegistrationClosed } from "./events/eventNotice.js";
import { useImageSrc } from "./ui/Img.jsx";
import { cheapestPass, isEarlyBird, rupees } from "../data/passes.js";


const FILTERS = [
  { key: "all",               label: "All Events",    icon: "calendar_today" },
  { key: "Workshop",          label: "Workshops",     icon: "lightbulb" },
  { key: "Coding & Projects", label: "Competitions",  icon: "workspace_premium" },
  { key: "Networking & Social", label: "Meetups",     icon: "groups" },
  { key: "Music",             label: "Cultural",      icon: "star" },
  { key: "Sports",            label: "Sports",        icon: "local_fire_department" },
];

function RangePicker({ value, options, onChange }) {
  const [open, setOpen] = useState(false);
  const boxRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const away = (e) => { if (boxRef.current && !boxRef.current.contains(e.target)) setOpen(false); };
    const esc = (e) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", away);
    document.addEventListener("touchstart", away);
    window.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", away);
      document.removeEventListener("touchstart", away);
      window.removeEventListener("keydown", esc);
    };
  }, [open]);

  const current = options.find((o) => o.key === value) || options[0];

  return (
    <div ref={boxRef} className="relative shrink-0">
      <button
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className={cx(
          "inline-flex items-center gap-2 h-10 pl-4 pr-3 rounded-full border text-[12.5px] font-semibold transition-colors",
          open ? "bg-bg-sunken border-line-strong text-ink" : "bg-bg-raised border-line text-ink-2 hover:text-ink"
        )}
      >
        {current.label}
        <Icon name="expand_more" size={16}
              className={cx("text-ink-3 transition-transform duration-200", open && "rotate-180")} />
      </button>

      {open && (
        <div role="listbox"
             className="absolute right-0 top-12 z-30 w-44 p-1 rounded-2xl bg-bg-raised border border-line shadow-pop animate-pop">
          {options.map((o) => {
            const on = o.key === value;
            return (
              <button
                key={o.key}
                role="option"
                aria-selected={on}
                onClick={() => { onChange(o.key); setOpen(false); }}
                className={cx(
                  "w-full flex items-center gap-2 px-3 h-9 rounded-xl text-left text-[13px] transition-colors",
                  on ? "bg-accent-wash text-accent font-semibold" : "text-ink hover:bg-bg-sunken"
                )}
              >
                <span className="flex-1 truncate">{o.label}</span>
                {on && <Icon name="check" size={15} />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

const RANGES = [
  { key: "all",   label: "Any time" },
  { key: "week",  label: "This week" },
  { key: "month", label: "This month" },
];

// Colour per badge, as whole class strings so Tailwind's scanner keeps them.
// The poster doubles as the page banner and as the fallback card cover.
const EVENT_POSTER = "/techideate_51.jpg";

function TicketsLive({ event, registered, onRegister, onOpenPass }) {
  if (!event) return null;
  const saving = cheapestPass.was - cheapestPass.amount;
  const closed = isRegistrationClosed(event);
  if (closed && !registered) {
    return (
      <section className="w-full rounded-2xl p-4 sm:px-5 bg-bg-raised ring-1 ring-line">
        <EventAvailability event={event} />
      </section>
    );
  }

  return (
    <section className={cx(
      "w-full rounded-2xl p-4 sm:px-5",
      "bg-gradient-to-r from-c-green/15 via-c-green/8 to-transparent ring-1 ring-c-green/25",
      "flex flex-col sm:flex-row sm:items-center gap-3"
    )}>
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-2">
          {/* A dot that moves, because "live" is the claim being made. */}
          <span className="relative grid place-items-center w-2 h-2 shrink-0">
            <span className="absolute inset-0 rounded-full bg-c-green animate-ping opacity-75" />
            <span className="relative w-2 h-2 rounded-full bg-c-green" />
          </span>
          <span className="text-[11px] font-bold uppercase tracking-[0.08em] text-c-green">
            {registered ? "You are in" : "Registrations are open"}
          </span>
          {!registered && !closed && isEarlyBird && (
            <span className="inline-flex items-center h-[18px] px-1.5 rounded-md bg-c-green/15 text-c-green
              ring-1 ring-c-green/30 text-[10px] font-bold uppercase tracking-[0.06em] leading-none shrink-0">
              Early bird
            </span>
          )}
        </span>

        <span className="block text-lg font-bold text-ink mt-1.5 truncate">{event.title}</span>
        <span className="block text-xs text-ink-2 mt-0.5 truncate">
          {event.when}{event.where ? ` · ${event.where}` : ""}
        </span>

        <EventAvailability event={event} className="mt-2.5" compact={registered} />

        {!registered && !closed && (
          <span className="flex items-baseline gap-1.5 mt-2">
            <span className="text-xs text-ink-2">Passes from</span>
            {isEarlyBird && (
              <span className="text-xs font-semibold text-ink-3 line-through tabular-nums">
                {rupees(cheapestPass.was)}
              </span>
            )}
            <span className="text-base font-bold text-ink tabular-nums">{rupees(cheapestPass.amount)}</span>
            {saving > 0 && (
              <span className="text-xs font-semibold text-c-green">save {rupees(saving)}</span>
            )}
          </span>
        )}
      </span>

      <button
        onClick={() => (registered ? onOpenPass?.(event) : onRegister?.(event))}
        className="shrink-0 h-11 px-6 rounded-full bg-c-green text-white text-[13.5px] font-bold
          hover:opacity-90 active:scale-[0.98] transition-all"
      >
        {registered ? "View your pass" : "Register now"}
      </button>
    </section>
  );
}

function Poster({ src, className, alt = "", fit = "contain" }) {
  const resolved = useImageSrc(src);
  return (
    <div className={cx("relative overflow-hidden bg-bg-sunken", className)}>
      {resolved && (
        <>
          <img src={resolved} alt="" aria-hidden="true"
               className="absolute inset-0 w-full h-full object-cover scale-110 blur-2xl opacity-60" />
          <img src={resolved} alt={alt} loading="lazy"
               className={cx("relative w-full h-full", fit === "cover" ? "object-cover" : "object-contain")} />
        </>
      )}
    </div>
  );
}

const BADGE = {
  Featured: "bg-accent text-accent-ink",
  Workshop: "bg-c-green text-white",
  Sports:   "bg-c-orange text-white",
  Cultural: "bg-c-pink text-white",
  Event:    "bg-ink text-bg-raised",
};

const dayLabel = (d) => {
  if (!d) return null;
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const x = new Date(d); x.setHours(0, 0, 0, 0);
  const days = Math.round((x - today) / 86400e3);
  if (days === 0) return "Today";
  if (days === 1) return "Tomorrow";
  if (days > 1 && days < 7) return d.toLocaleDateString(undefined, { weekday: "short" });
  return d.toLocaleDateString(undefined, { day: "numeric", month: "short" });
};

const timeLabel = (d) =>
  d ? d.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" }) : null;

const tagsOf = (e) =>
  (String(e.desc || "").match(/#[a-zA-Z][\w-]{1,20}/g) || []).slice(0, 3);


function EventCard({ e, registered, onRegister, onOpen }) {
  const closed = isRegistrationClosed(e);
  const cat = CATEGORIES.find((x) => x.name === e.category);
  const badge = e.featured ? "Featured"
    : e.category === "Workshop" ? "Workshop"
    : e.category === "Sports" ? "Sports"
    : "Event";
  const tags = tagsOf(e);

  return (
    <article className="w-full bg-bg-raised rounded-2xl border border-line p-4 flex flex-col sm:flex-row gap-4">
      <div className="relative w-full sm:w-[200px] h-[140px] shrink-0 rounded-xl overflow-hidden bg-bg-sunken">
        {e.imageUrl || EVENT_POSTER ? (
          <Poster src={e.imageUrl || EVENT_POSTER} className="w-full h-full" fit="cover" />
        ) : (
          <span className="w-full h-full grid place-items-center">
            <Icon name={cat?.msr || "calendar_today"} size={30} className={cat?.tint || "text-ink-3"} />
          </span>
        )}
        <span className={cx(
          "absolute top-2.5 left-2.5 px-2.5 py-1 rounded-lg text-[11px] font-bold",
          BADGE[badge] || BADGE.Event
        )}>
          {badge === "Event" ? e.category : badge}
        </span>
      </div>

      <div className="min-w-0 flex-1 flex flex-col">
        <div className="flex items-start justify-between gap-3">
          <button onClick={() => onOpen?.(e)} className="min-w-0 text-left py-1.5 -my-1.5">
            <h3 className="text-[16px] font-bold text-ink leading-snug">{e.title}</h3>
          </button>

          <button
            onClick={() => !registered && !closed && onRegister?.(e)}
            disabled={registered || closed}
            className={cx(
              "shrink-0 h-9 px-4 rounded-full text-[12.5px] font-semibold transition-all",
              registered
                ? "bg-accent-wash text-accent cursor-default"
                : closed
                  ? "bg-bg-sunken text-ink-3 cursor-default"
                  : "bg-accent text-accent-ink hover:bg-accent-press active:scale-[0.98]"
            )}
          >
            {registered ? "Registered" : closed ? "Closed" : "Register"}
          </button>
        </div>

        {e.desc && (
          <p className="text-[13px] text-ink-2 leading-relaxed mt-1 line-clamp-2">
            {e.desc.replace(/#[a-zA-Z][\w-]{1,20}/g, "").trim()}
          </p>
        )}

        <div className="flex items-center flex-wrap gap-x-4 gap-y-1.5 mt-2.5 text-[12px] text-ink-2">
          <span className="inline-flex items-center gap-1.5">
            <Icon name="calendar_today" size={14} className="text-ink-3" />
            {[dayLabel(e.startsAt), e.when].filter(Boolean).join(" · ") || "Date TBA"}
          </span>
          {e.where && (
            <span className="inline-flex items-center gap-1.5">
              <Icon name="location_on" size={14} className="text-ink-3" />
              {e.where}
            </span>
          )}
        </div>

        <EventAvailability event={e} className="mt-3" />

        {tags.length > 0 && (
          <div className="flex items-center flex-wrap gap-1.5 mt-2.5">
            {tags.map((t) => (
              <span key={t} className="px-2.5 py-1 rounded-lg bg-bg-sunken text-[11.5px] font-medium text-ink-2">
                {t}
              </span>
            ))}
          </div>
        )}
      </div>
    </article>
  );
}


export function EventsScreen({
  events, onRegister, registeredEventIds = [], onOpenEvent, passes = [], onOpenPass, home = false, onSearch, onExplore,
  joinedCommunities, onOpenCommunity, onFindCommunities,
}) {
  const [filter, setFilter] = useState("all");
  const [range, setRange] = useState("all");
  const [day, setDay] = useState(null);

  const sorted = useMemo(
    () => [...events].sort((a, b) => (a.startsAt?.getTime() || 0) - (b.startsAt?.getTime() || 0)),
    [events]
  );

  const shown = useMemo(() => {
    let list = sorted;
    if (filter !== "all") list = list.filter((e) => e.category === filter);

    if (range !== "all") {
      const now = Date.now();
      const span = range === "week" ? 7 : 31;
      list = list.filter((e) => {
        if (!e.startsAt) return false;
        const days = (e.startsAt.getTime() - now) / 86400e3;
        return days >= -1 && days <= span;
      });
    }

    if (day) {
      list = list.filter((e) =>
        e.startsAt &&
        e.startsAt.getFullYear() === day.getFullYear() &&
        e.startsAt.getMonth() === day.getMonth() &&
        e.startsAt.getDate() === day.getDate()
      );
    }
    return list;
  }, [sorted, filter, range, day]);

  const upcoming = useMemo(() => sorted.slice(0, 4), [sorted]);

  // Only categories that have something in them. A filter that always returns
  // nothing is worse than one fewer filter.
  const live = useMemo(() => {
    const present = new Set(events.map((e) => e.category));
    return FILTERS.filter((f) => f.key === "all" || present.has(f.key));
  }, [events]);

  const next = useMemo(
    () => sorted.find((e) => isDemoOpen(e) || !e.startsAt || e.startsAt.getTime() > Date.now() - 6 * 3600e3) || null,
    [sorted]
  );

  return (
    <Screen>
      {/* The explore page: dark whatever the theme, as on the reference. */}
      <div className="xp-page">
        {home ? (
          <HomeView events={events} registeredEventIds={registeredEventIds} onRegister={onRegister} onOpenEvent={onOpenEvent} onSearch={onSearch} onExplore={onExplore}
            joinedCommunities={joinedCommunities} onOpenCommunity={onOpenCommunity} onFindCommunities={onFindCommunities} />
        ) : (
          <>
            <ExploreHero place="MUJ" />
            <ExploreRows
          events={events}
          registeredEventIds={registeredEventIds}
          onRegister={onRegister}
          onOpenEvent={onOpenEvent}
        />
          </>
        )}
      </div>
    </Screen>
  );
}
