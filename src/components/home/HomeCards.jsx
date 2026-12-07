import { useEffect, useMemo, useState } from "react";
import { ArrowRight, Check, Heart, Ticket, UsersThree, UserCircle } from "@phosphor-icons/react";
import { cx } from "../ui/Primitives.jsx";
import { EventArt } from "../orbit/EventArt.jsx";
import { EventListRow } from "../orbit/EventCards.jsx";
import { countdownParts, longDate, timeText } from "../orbit/format.js";

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const FULL_DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export function Panel({ children, className, style }) {
  return (
    <section className={cx("rounded-[28px] bg-bg-raised p-5 shadow-[0_0_0_1px_rgb(var(--line))] sm:p-6 reveal", className)} style={style}>
      {children}
    </section>
  );
}

function PanelTitle({ eyebrow, title, action }) {
  return (
    <div className="flex items-start justify-between gap-3">
      <div>
        {eyebrow && <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-accent">{eyebrow}</p>}
        <h3 className="mt-1 font-display text-[22px] font-bold leading-tight tracking-[-0.02em] text-ink">{title}</h3>
      </div>
      {action}
    </div>
  );
}

// For someone new: three things that make Orbit useful, ticked off as they
// happen. Each step is worked out from what the student has actually done.
export function GetStarted({ verified, joinedCount, plannedCount, onSignIn, onFindClubs, onExplore, name }) {
  const steps = [
    { key: "account", Icon: UserCircle, done: verified, title: "Make your account",
      body: "Sign in with Google so you can join clubs and get passes.", cta: "Sign in", onClick: onSignIn },
    { key: "clubs", Icon: UsersThree, done: joinedCount >= 3, title: `Join 3 clubs${joinedCount ? ` (${Math.min(joinedCount, 3)}/3)` : ""}`,
      body: "Their events and posts come to you first.", cta: "Find clubs", onClick: onFindClubs },
    { key: "plan", Icon: Ticket, done: plannedCount > 0, title: "Plan your first night out",
      body: "Save an event or grab a pass. It lands here on Home.", cta: "Explore MUJ", onClick: onExplore },
  ];
  const done = steps.filter((s) => s.done).length;
  const nextStep = steps.find((s) => !s.done);
  const pct = Math.round((done / steps.length) * 100);
  const R = 26;
  const C = 2 * Math.PI * R;

  return (
    <Panel className="lg:col-span-7" style={{ "--i": 1 }}>
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-accent">New here{name ? `, ${name}` : ""}?</p>
          <h3 className="mt-1 font-display text-[26px] font-bold leading-tight tracking-[-0.025em] text-ink">Get set up in a minute</h3>
          <p className="mt-1 text-[14px] text-ink-2">Three steps and Home fills up with your plans.</p>
        </div>
        <span className="relative grid h-[68px] w-[68px] shrink-0 place-items-center">
          <svg width="68" height="68" viewBox="0 0 68 68" className="-rotate-90">
            <circle cx="34" cy="34" r={R} fill="none" stroke="rgb(var(--line))" strokeWidth="6" />
            <circle cx="34" cy="34" r={R} fill="none" stroke="rgb(var(--accent))" strokeWidth="6" strokeLinecap="round"
              strokeDasharray={C} strokeDashoffset={C * (1 - done / steps.length)} style={{ transition: "stroke-dashoffset 1s var(--ease-out)" }} />
          </svg>
          <span className="absolute font-display text-[16px] font-bold text-ink tabular">{pct}%</span>
        </span>
      </div>

      <ol className="mt-5 grid gap-2.5 sm:grid-cols-3">
        {steps.map((s, i) => {
          const isNext = nextStep?.key === s.key;
          return (
            <li key={s.key}>
              <button
                type="button"
                onClick={s.done ? undefined : s.onClick}
                disabled={s.done}
                className={cx(
                  "flex h-full w-full flex-col rounded-[20px] p-4 text-left transition-[background-color,transform] duration-200",
                  s.done ? "bg-bg-sunken/60" : isNext ? "bg-solid text-solid-ink hover:bg-solid-press active:scale-[0.98]" : "bg-bg-sunken hover:bg-line/70"
                )}
              >
                <span className="flex items-center justify-between">
                  <span className={cx("grid h-9 w-9 place-items-center rounded-full",
                    s.done ? "bg-c-green text-white" : isNext ? "bg-white/15" : "bg-bg-raised text-ink")}>
                    {s.done ? <Check size={17} weight="bold" /> : <s.Icon size={19} weight="bold" />}
                  </span>
                  <span className={cx("text-[11px] font-bold tabular", isNext ? "opacity-60" : "text-ink-3")}>0{i + 1}</span>
                </span>
                <span className={cx("mt-4 block text-[15px] font-bold leading-snug", s.done ? "text-ink-3 line-through decoration-2" : "")}>{s.title}</span>
                <span className={cx("mt-1 block text-[12.5px] leading-relaxed", isNext ? "opacity-70" : "text-ink-2")}>{s.body}</span>
                {!s.done && (
                  <span className={cx("mt-auto inline-flex items-center gap-1 pt-3 text-[13px] font-bold", isNext ? "" : "text-ink")}>
                    {s.cta}<ArrowRight size={14} weight="bold" />
                  </span>
                )}
              </button>
            </li>
          );
        })}
      </ol>
    </Panel>
  );
}

function useNow(every = 1000) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), every);
    return () => clearInterval(t);
  }, [every]);
  return now;
}

// For someone with plans: the next one as a ticket, counting down.
export function NextUp({ event, isPass, onOpen, moreCount = 0, onSeeAll }) {
  const now = useNow();
  const t = countdownParts(event.startsAt?.getTime() ?? now, now);
  const cells = t.d > 0
    ? [["days", t.d], ["hrs", t.h], ["min", t.m], ["sec", t.s]]
    : [["hrs", t.h], ["min", t.m], ["sec", t.s]];

  return (
    <Panel className="relative overflow-hidden p-0 sm:p-0 lg:col-span-7" style={{ "--i": 1 }}>
      <div className="grid sm:grid-cols-[220px_minmax(0,1fr)]">
        <button type="button" onClick={() => onOpen?.(event)} className="relative aspect-[16/10] sm:aspect-auto" aria-label={event.title}>
          <EventArt event={event} className="absolute inset-0" imgClassName="animate-kenburns" />
        </button>
        <div className="relative flex flex-col p-5 sm:p-6">
          {/* the ticket's torn edge */}
          <span className="absolute -left-3 top-1/2 hidden h-6 w-6 -translate-y-1/2 rounded-full bg-bg sm:block" />
          <span className="absolute bottom-6 left-0 top-6 hidden border-l-2 border-dashed border-line sm:block" />
          <div className="flex items-center justify-between gap-3">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-accent">
              {isPass ? "Your next pass" : "Saved for later"}
            </p>
            {moreCount > 0 && (
              <button type="button" onClick={onSeeAll} className="text-[12.5px] font-semibold text-ink-2 hover:text-ink">
                +{moreCount} more
              </button>
            )}
          </div>
          <h3 className="mt-1.5 font-display text-[26px] font-bold leading-[1.05] tracking-[-0.025em] text-ink line-clamp-2">{event.title}</h3>
          <p className="mt-1.5 text-[13.5px] text-ink-2">{longDate(event.startsAt)} · {timeText(event.startsAt)}{event.where ? ` · ${event.where}` : ""}</p>

          <div className="mt-5 flex items-end gap-2" aria-live="off">
            {t.done ? (
              <span className="font-display text-[34px] font-bold text-accent">It's on now</span>
            ) : cells.map(([label, value]) => (
              <span key={label} className="flex min-w-[58px] flex-col items-center rounded-2xl bg-bg-sunken px-2 py-2">
                <span className="font-display text-[28px] font-bold leading-none text-ink tabular">{String(value).padStart(2, "0")}</span>
                <span className="mt-1 text-[10px] font-bold uppercase tracking-[0.12em] text-ink-3">{label}</span>
              </span>
            ))}
          </div>

          <div className="mt-5 flex flex-wrap gap-2">
            <button type="button" onClick={() => onOpen?.(event)}
              className="inline-flex h-11 items-center gap-2 rounded-full bg-solid px-5 text-[14px] font-bold text-solid-ink transition-[background-color,transform] hover:bg-solid-press active:scale-[0.97]">
              {isPass ? <><Ticket size={17} weight="fill" />Show my pass</> : <><Heart size={17} weight="fill" />Get a pass</>}
            </button>
          </div>
        </div>
      </div>
    </Panel>
  );
}

// The next seven days as a strip. Each day shows how many events it has;
// picking one lists them underneath.
export function WeekStrip({ events, onOpen, registeredIds = [], className }) {
  const days = useMemo(() => {
    const base = new Date(); base.setHours(0, 0, 0, 0);
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(base); d.setDate(base.getDate() + i);
      const list = events.filter((e) => e.startsAt && e.startsAt.toDateString() === d.toDateString())
        .sort((a, b) => a.startsAt - b.startsAt);
      return { d, list };
    });
  }, [events]);
  const firstBusy = Math.max(0, days.findIndex((x) => x.list.length > 0));
  const [pick, setPick] = useState(null);
  const sel = pick ?? firstBusy;
  const chosen = days[sel];
  const max = Math.max(1, ...days.map((x) => x.list.length));

  return (
    <Panel className={cx("lg:col-span-5", className)} style={{ "--i": 2 }}>
      <PanelTitle eyebrow="Next 7 days" title="Your week at MUJ" />
      <div className="mt-4 grid grid-cols-7 gap-1.5" role="tablist" aria-label="Days">
        {days.map(({ d, list }, i) => {
          const on = i === sel;
          return (
            <button
              key={i}
              type="button"
              role="tab"
              aria-selected={on}
              onClick={() => setPick(i)}
              className={cx(
                "flex flex-col items-center rounded-2xl py-2.5 transition-[background-color,color,transform] duration-200 active:scale-95",
                on ? "bg-solid text-solid-ink" : "text-ink hover:bg-bg-sunken"
              )}
            >
              <span className={cx("text-[10.5px] font-bold uppercase tracking-wide", on ? "opacity-70" : "text-ink-3")}>
                {i === 0 ? "Today" : DAYS[d.getDay()]}
              </span>
              <span className="mt-0.5 font-display text-[19px] font-bold leading-6 tabular">{d.getDate()}</span>
              <span className="mt-1.5 flex h-5 items-end gap-[2px]" aria-label={`${list.length} events`}>
                {list.length === 0
                  ? <span className={cx("h-1 w-1 rounded-full", on ? "bg-white/30" : "bg-line-strong/60")} />
                  : Array.from({ length: Math.min(list.length, 4) }, (_, k) => (
                      <span key={k} className={cx("w-[3px] rounded-full", on ? "bg-accent" : "bg-accent/70")}
                        style={{ height: `${8 + (list.length / max) * 12 - k * 2}px` }} />
                    ))}
              </span>
            </button>
          );
        })}
      </div>
      <div className="mt-3 min-h-[150px]">
        {chosen.list.length === 0 ? (
          <p className="grid h-[150px] place-items-center rounded-2xl bg-bg-sunken/60 px-6 text-center text-[13.5px] text-ink-2">
            {sel === 0 ? "Nothing on today yet." : sel === 1 ? "Nothing on tomorrow yet." : `Nothing on ${FULL_DAYS[chosen.d.getDay()]} yet.`}
          </p>
        ) : (
          <div key={sel} className="animate-fade-in">
            {chosen.list.slice(0, 3).map((e) => (
              <EventListRow key={e.id} event={e} onOpen={onOpen} registered={registeredIds.includes(e.id)} />
            ))}
            {chosen.list.length > 3 && (
              <p className="px-2 pt-1 text-[12.5px] font-semibold text-ink-3">and {chosen.list.length - 3} more that day</p>
            )}
          </div>
        )}
      </div>
    </Panel>
  );
}
