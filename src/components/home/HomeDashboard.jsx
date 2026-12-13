import { useMemo } from "react";
import { ArrowRight, MagnifyingGlass } from "@phosphor-icons/react";
import { Screen } from "../ui/Layout.jsx";
import { useStarredEvents } from "../../utils/starredEvents.js";
import { ScrollRow, SeeAll } from "../orbit/ScrollRow.jsx";
import { TallEventCard, WideEventCard } from "../orbit/EventCards.jsx";
import { ClubCard } from "../orbit/ClubCard.jsx";
import { Marquee } from "../orbit/Marquee.jsx";
import { GRACE, VIBES, greeting, isPast, sortByStart } from "../orbit/format.js";
import { Spotlight } from "./Spotlight.jsx";
import { GetStarted, NextUp, WeekStrip } from "./HomeCards.jsx";

const WEEK = 7 * 86400e3;
const GUTTER = "px-5 sm:px-8 lg:px-10";

export function HomeDashboard({
  user, verified, events, clubs, joinedIds = [], registeredIds = [],
  onOpenEvent, onOpenClub, onJoinClub, onSearch, onExplore, onFindClubs, onSignIn,
}) {
  const { starredIds } = useStarredEvents();

  const data = useMemo(() => {
    const now = Date.now();
    const upcoming = sortByStart(events).filter((e) => !isPast(e, now));
    const passes = upcoming.filter((e) => registeredIds.includes(e.id));
    const saved = upcoming.filter((e) => starredIds.includes(e.id) && !registeredIds.includes(e.id));
    const withPictures = upcoming.filter((e) => e.imageUrl || e.image);
    const featured = [...new Set([
      ...withPictures.filter((e) => e.featured),
      ...withPictures,
    ])].slice(0, 5);
    const week = upcoming.filter((e) => e.startsAt && e.startsAt.getTime() - now < WEEK);
    const tonight = upcoming.filter((e) => e.startsAt && e.startsAt.toDateString() === new Date().toDateString()
      && e.startsAt.getTime() > now - GRACE);
    const free = week.filter((e) => e.price === 0).length;
    const vibes = VIBES.map((v) => ({ ...v, list: upcoming.filter(v.match) })).filter((v) => v.list.length >= 2);
    const toJoin = [...clubs].filter((c) => !joinedIds.includes(c.id)).sort((a, b) => (b.members || 0) - (a.members || 0)).slice(0, 12);
    return { upcoming, passes, saved, featured, week, tonight, free, vibes, toJoin };
  }, [events, registeredIds, starredIds, clubs, joinedIds]);

  const first = verified ? (user?.name || "").trim().split(/\s+/)[0] : "";
  const plans = [...data.passes, ...data.saved];
  const next = data.passes[0] || data.saved[0] || null;

  const headline = first ? `${greeting()}, ${first}.` : data.tonight.length ? "Tonight at MUJ." : "This week at MUJ.";
  const summary = [
    data.tonight.length ? `${data.tonight.length} on tonight` : null,
    `${data.week.length} ${data.week.length === 1 ? "event" : "events"} this week`,
    data.free ? `${data.free} free` : null,
  ].filter(Boolean).join(" · ");

  const clubsRow = data.toJoin.length > 0 && (
    <ScrollRow id="home-clubs" title="Clubs to join" count={clubs.length}
      action={<SeeAll onClick={onFindClubs} />} className="mt-14">
      {data.toJoin.map((c, i) => (
        <ClubCard key={c.id} club={c} index={i} onOpen={onOpenClub} joined={joinedIds.includes(c.id)} onJoin={onJoinClub} />
      ))}
    </ScrollRow>
  );

  return (
    <Screen className="orbit-home">
      <div className="mx-auto w-full max-w-[1400px] pb-16 lg:pt-6">
        <header className={`flex flex-col gap-5 pt-4 sm:flex-row sm:items-end sm:justify-between ${GUTTER}`}>
          <div className="reveal">
            <h1 className="font-display text-[40px] font-bold leading-[0.95] tracking-[-0.04em] text-ink sm:text-[54px] lg:text-[64px]">
              {headline}
            </h1>
            <p className="mt-3 flex items-center gap-2 text-[15px] text-ink-2">
              {data.tonight.length > 0 && <span className="h-2 w-2 animate-blink rounded-full bg-accent" />}
              {summary}
            </p>
          </div>
          <button type="button" onClick={onSearch}
            className="hidden h-12 w-full max-w-[340px] items-center gap-3 rounded-full bg-bg-raised px-5 text-left text-[14px] text-ink-3 shadow-[0_0_0_1px_rgb(var(--line))] transition-colors hover:text-ink-2 sm:flex reveal"
            style={{ "--i": 1 }}>
            <MagnifyingGlass size={18} weight="bold" className="text-ink-2" />
            <span className="flex-1">Search events, clubs, people</span>
            <kbd className="grid h-6 min-w-6 place-items-center rounded-md bg-bg-sunken px-1.5 font-sans text-[11px] font-bold text-ink-2">/</kbd>
          </button>
        </header>

        {data.featured.length > 0 && (
          <div className={`mt-7 ${GUTTER}`}>
            <Spotlight events={data.featured} onOpen={onOpenEvent} registeredIds={registeredIds} />
          </div>
        )}

        <div className={`mt-5 grid gap-5 lg:grid-cols-12 ${GUTTER}`}>
          {next ? (
            <NextUp
              event={next}
              isPass={registeredIds.includes(next.id)}
              onOpen={onOpenEvent}
              moreCount={plans.length - 1}
              onSeeAll={() => document.getElementById("home-plans")?.scrollIntoView({ behavior: "smooth", block: "center" })}
            />
          ) : (
            <GetStarted
              verified={verified}
              joinedCount={joinedIds.length}
              plannedCount={plans.length}
              onSignIn={onSignIn}
              onFindClubs={onFindClubs}
              onExplore={onExplore}
            />
          )}
          <WeekStrip events={data.upcoming} onOpen={onOpenEvent} registeredIds={registeredIds} />
        </div>

        {!next && clubsRow}

        {plans.length > 1 && (
          <ScrollRow id="home-plans" title="Your plans" count={plans.length} className="mt-14">
            {plans.map((e, i) => (
              <TallEventCard key={e.id} event={e} index={i} onOpen={onOpenEvent} registered={registeredIds.includes(e.id)} />
            ))}
          </ScrollRow>
        )}

        {data.week.length > 0 && (
          <ScrollRow id="home-week" title="Happening this week" count={data.week.length}
            action={<SeeAll onClick={onExplore} />} className="mt-14">
            {data.week.map((e, i) => (
              <WideEventCard key={e.id} event={e} index={i} onOpen={onOpenEvent} registered={registeredIds.includes(e.id)} />
            ))}
          </ScrollRow>
        )}

        <Marquee events={data.upcoming} onOpen={onOpenEvent} className="mt-14" />

        {data.vibes.map((v) => (
          <ScrollRow key={v.key} id={`home-${v.key}`} title={v.label} count={v.list.length}
            action={<SeeAll onClick={onExplore} />} className="mt-14">
            {v.list.map((e, i) => (
              <TallEventCard key={e.id} event={e} index={i} onOpen={onOpenEvent} registered={registeredIds.includes(e.id)} />
            ))}
          </ScrollRow>
        ))}

        {next && clubsRow}

        <section className={`mt-16 ${GUTTER}`}>
          <div className="relative overflow-hidden rounded-[28px] bg-[#111113] px-6 py-10 text-white sm:px-10 sm:py-12 reveal">
            <svg className="absolute -right-24 -top-24 h-[420px] w-[420px] opacity-60" viewBox="0 0 200 200" aria-hidden="true">
              <ellipse cx="100" cy="100" rx="96" ry="34" fill="none" stroke="rgb(240 78 35)" strokeWidth="1.5" transform="rotate(-24 100 100)" />
              <circle cx="100" cy="100" r="58" fill="none" stroke="rgba(255,255,255,.18)" strokeWidth="1.5" />
              <circle cx="186" cy="72" r="5" fill="rgb(240 78 35)" />
            </svg>
            <h2 className="relative max-w-[18ch] font-display text-[34px] font-bold leading-[1] tracking-[-0.03em] sm:text-[46px]">
              Run something at MUJ? Put it on Orbit.
            </h2>
            <p className="relative mt-3 max-w-[46ch] text-[15px] text-white/70">
              Clubs list their events on Orbit with passes and QR check-in, and reach every student on campus. Tell us about yours and we'll set it up.
            </p>
            <a href="mailto:team.orbit@gmail.com?subject=List%20my%20club%20on%20Orbit"
              className="relative mt-6 inline-flex h-12 items-center gap-2 rounded-full bg-white px-6 text-[14.5px] font-bold text-[#111113] transition-[transform,background-color] hover:bg-white/90 active:scale-[0.97]">
              List your club <ArrowRight size={17} weight="bold" />
            </a>
          </div>
        </section>
      </div>
    </Screen>
  );
}
