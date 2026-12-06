import { useMemo, useState } from "react";
import { MagnifyingGlass } from "@phosphor-icons/react";
import { CATEGORIES } from "../data/constants.js";
import { communityTrendScore } from "../utils/helpers.js";
import { Button, Input, cx } from "./ui/Primitives.jsx";
import { Screen, Empty } from "./ui/Layout.jsx";
import { CommunityPauseNotice } from "./CommunityPause.jsx";
import { CommunityCard } from "./events/CommunityCard.jsx";
import { HomeHero } from "./events/HomeHero.jsx";
import { Row } from "./events/ExploreRows.jsx";

const SAMPLE_CLUBS = [
  ["orbit-coding-club", "Build Club", "Coding & Projects", "Make something together at campus build nights.", "tech-and-design"],
  ["orbit-design-club", "Campus Design Studio", "Art & Design", "Bring a sketch, a poster, or an idea to workshop.", "creative-workshops"],
  ["orbit-music-club", "MUJ Jam Room", "Music", "Find people to jam with and trade setlists.", "live-music"],
  ["orbit-sports-club", "Weekend Sports Club", "Sports", "Pick-up games, friendly matches, and team practice.", "campus-sports"],
].map(sampleCard);

const SAMPLE_COMMUNITIES = [
  ["orbit-game-group", "Game Night Crew", "Gaming", "Find a table for board games or a team for co-op.", "game-nights"],
  ["orbit-study-group", "Library After Hours", "Study", "Study together, swap notes, and keep each other on track.", "student-life"],
  ["orbit-fest-group", "Campus Fest Crew", "Networking & Social", "Find friends to go with and compare campus fest plans.", "campus-fests"],
  ["orbit-workshop-group", "Creative After Class", "Workshop", "Try a small creative project with people across campus.", "student-clubs"],
].map(sampleCard);

function sampleCard([id, name, category, desc, image]) {
  return { id, name, category, desc, avatarUrl: `/landing/culture/${image}.webp`, sample: true };
}

const SCOPES = [
  { key: "all", label: "All" },
  { key: "clubs", label: "Clubs" },
  { key: "communities", label: "Communities" },
];

export function ExploreScreen({ scope, setScope, clubs, communities, onOpen, joinedIds = [], onJoinToggle }) {
  const [query, setQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [cat, setCat] = useState(null);

  const groups = useMemo(() => [
    { key: "clubs", label: "student clubs", cards: clubs.length ? [...clubs].sort((a, b) => communityTrendScore(b) - communityTrendScore(a)) : SAMPLE_CLUBS },
    { key: "communities", label: "campus communities", cards: communities.length ? [...communities].sort((a, b) => communityTrendScore(b) - communityTrendScore(a)) : SAMPLE_COMMUNITIES },
  ], [clubs, communities]);
  const scoped = scope === "all" ? groups : groups.filter((group) => group.key === scope);
  const topics = new Set(scoped.flatMap((group) => group.cards.map((community) => community.category)));
  const topic = topics.has(cat) ? cat : null;
  const search = query.trim().toLowerCase();
  const results = scoped.map((group) => ({
    ...group,
    cards: group.cards.filter((community) =>
      (!topic || community.category === topic) &&
      (!search || [community.name, community.category, community.desc].some((value) => value?.toLowerCase().includes(search)))
    ),
  })).filter((group) => group.cards.length > 0);

  return (
    <Screen className="dark xp-communities-screen">
      <div className="xp-page">
        <HomeHero title="Find your people." subtitle="Explore the clubs and student communities at Manipal University Jaipur.">
          <div className="xp-home-tabs" role="group" aria-label="Directory view">
            <button
              type="button"
              className={cx("xp-home-tab", searchOpen && "is-on")}
              aria-expanded={searchOpen}
              aria-controls="community-directory-search"
              onClick={() => { setSearchOpen(!searchOpen); if (searchOpen) setQuery(""); }}
            >
              <MagnifyingGlass size={22} aria-hidden="true" />Search
            </button>
            {SCOPES.map(({ key, label }) => (
              <button
                key={key}
                type="button"
                className={cx("xp-home-tab", scope === key && "is-on")}
                aria-pressed={scope === key}
                onClick={() => { setScope(key); setCat(null); }}
              >
                {label}<span className="xp-home-count">
                  {groups.filter((group) => key === "all" || group.key === key).reduce((count, group) => count + group.cards.length, 0)}
                </span>
              </button>
            ))}
          </div>
          <div id="community-directory-search" hidden={!searchOpen} className="xp-directory-search">
            {searchOpen && (
              <Input
                autoFocus
                type="search"
                aria-label="Search communities and clubs"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search communities and clubs"
                className="h-11 rounded-full px-4"
              />
            )}
          </div>
        </HomeHero>

        <div className="xp-directory-details">
          <div className="xp-directory-topics" role="group" aria-label="Topics">
            <button type="button" className="xp-home-tab" aria-pressed={!topic} onClick={() => setCat(null)}>All topics</button>
            {CATEGORIES.filter(({ name }) => topics.has(name)).map(({ name }) => (
              <button key={name} type="button" className="xp-home-tab" aria-pressed={topic === name}
                onClick={() => setCat(topic === name ? null : name)}>
                {name}
              </button>
            ))}
          </div>
        </div>

        {results.map(({ key, label, cards }) => (
          <Row
            key={key}
            className="xp-home-row xp-directory-row"
            section={{
              key: `directory-${key}`,
              title: label,
              layout: "tall",
              render: (community) => (
                <CommunityCard key={community.id} community={community} onOpen={onOpen}
                  joined={joinedIds.includes(community.id)} onJoin={onJoinToggle} />
              ),
            }}
            cards={cards}
            arrowsFrom={3}
          />
        ))}

        {results.length === 0 && (
          <div className="xp-directory-details">
            <Empty icon="search_off" title="Nothing found" body="Try a different search or topic."
              action={<Button tone="blue" onClick={() => { setQuery(""); setCat(null); }}>Clear filters</Button>} />
          </div>
        )}
        <div className="xp-directory-details xp-directory-notice">
          <CommunityPauseNotice />
        </div>
      </div>
    </Screen>
  );
}
