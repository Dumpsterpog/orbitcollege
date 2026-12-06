import { useMemo, useState } from "react";
import { MagnifyingGlass, Plus } from "@phosphor-icons/react";
import { cx } from "../ui/Primitives.jsx";
import { HomeHero } from "./HomeHero.jsx";
import { Row } from "./ExploreRows.jsx";
import { CommunityCard } from "./CommunityCard.jsx";
import { useStarredEvents } from "../../utils/starredEvents.js";
import "./explore.css";

// The home page: a welcome, pill tabs, and the events that matter to you in the
// same sideways row the explore page uses for trending. It only reads the events
// and registrations it is given and calls the handlers it is given.

const GRACE = 6 * 3600e3; // an event stays "upcoming" for a few hours after it starts

const TITLES = { upcoming: "saved events", trending: "trending at muj", attended: "attended" };

// A section with nothing in it yet: the same heading as when it is full, then
// one dashed box that leads to where you can fill it.
function EmptySection({ id, title, label, onClick, last }) {
  return (
    <section className={cx("xp-section xp-home-row", last && "xp-home-last")} aria-labelledby={id}>
      <div className="xp-head">
        <div className="xp-heading"><h2 className="xp-heading-text" id={id}>{title}</h2></div>
      </div>
      <button type="button" className="xp-home-new" onClick={onClick}>
        <Plus size={22} aria-hidden="true" />{label}
      </button>
    </section>
  );
}

export function HomeView({
  events, registeredEventIds = [], onRegister, onOpenEvent, onSearch, onExplore,
  joinedCommunities = [], onOpenCommunity, onFindCommunities,
}) {
  const [tab, setTab] = useState("upcoming");
  const { starred } = useStarredEvents();

  const lists = useMemo(() => {
    const now = Date.now();
    const sorted = [...events].sort((a, b) => (a.startsAt?.getTime() || 0) - (b.startsAt?.getTime() || 0));
    const mine = sorted.filter((e) => registeredEventIds.includes(e.id));
    const isPast = (e) => e.startsAt && e.startsAt.getTime() < now - GRACE;
    // Starred events: the live event if it still exists, else the saved copy.
    const starredEvents = starred
      .filter((s) => !registeredEventIds.includes(s.id))
      .map((s) => sorted.find((e) => e.id === s.id) || s);
    return {
      upcoming: [...mine, ...starredEvents].filter((e) => !isPast(e)),
      trending: sorted.filter((e) => !isPast(e)).slice(0, 12),
      attended: mine.filter(isPast).reverse(),
    };
  }, [events, registeredEventIds, starred]);

  const upcomingCount = lists.upcoming.length;
  const subtitle = (
    <>You have <b>{upcomingCount === 0 ? "no" : upcomingCount} upcoming {upcomingCount === 1 ? "event" : "events"}</b>.</>
  );

  const tabs = [
    { key: "upcoming", label: "Upcoming", count: lists.upcoming.length },
    { key: "trending", label: "Trending at MUJ" },
    { key: "attended", label: "Attended", count: lists.attended.length },
  ];
  const shown = lists[tab];

  // Sample cards are not real events, so there is nothing to open.
  const open = (event) => { if (!event.sample) onOpenEvent?.(event); };

  return (
    <>
      <HomeHero subtitle={subtitle}>
        <div className="xp-home-tabs" role="tablist" aria-label="Your events">
          <button type="button" className="xp-home-tab" onClick={onSearch}>
            <MagnifyingGlass size={22} aria-hidden="true" />Search
          </button>
          {tabs.map((t) => (
            <button
              key={t.key}
              type="button"
              role="tab"
              aria-selected={tab === t.key}
              className={cx("xp-home-tab", tab === t.key && "is-on")}
              onClick={() => setTab(t.key)}
            >
              {t.label}{t.count !== undefined && <span className="xp-home-count">{t.count}</span>}
            </button>
          ))}
        </div>
      </HomeHero>

      {shown.length > 0 ? (
        <Row
          key={tab}
          section={{ key: `home-${tab}`, title: TITLES[tab], layout: "wide" }}
          cards={shown}
          registeredEventIds={registeredEventIds}
          onRegister={onRegister}
          onOpenEvent={open}
          className="xp-home-row"
          arrowsFrom={3}
        />
      ) : (
        <EmptySection
          id={`home-${tab}-empty`}
          title={TITLES[tab]}
          label={tab === "attended" ? "Nothing attended yet. Find events" : "Find events to join"}
          onClick={onExplore}
        />
      )}

      {joinedCommunities.length > 0 ? (
        <Row
          section={{
            key: "home-communities",
            title: "joined communities",
            layout: "tall",
            render: (community) => <CommunityCard key={community.id} community={community} onOpen={onOpenCommunity} />,
          }}
          cards={joinedCommunities}
          registeredEventIds={[]}
          className="xp-home-row xp-home-last"
          arrowsFrom={3}
        />
      ) : (
        <EmptySection
          id="home-communities-empty"
          title="joined communities"
          label="Find communities to join"
          onClick={onFindCommunities}
          last
        />
      )}
    </>
  );
}
