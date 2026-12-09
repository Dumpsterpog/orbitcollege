import { useMemo, useState } from "react";
import { MagnifyingGlass, SealCheck, X } from "@phosphor-icons/react";
import { CATEGORIES } from "../../data/constants.js";
import { communityTrendScore } from "../../utils/helpers.js";
import { cx } from "../ui/Primitives.jsx";
import { Screen } from "../ui/Layout.jsx";
import { useImageSrc } from "../ui/Img.jsx";
import { ScrollRow } from "../orbit/ScrollRow.jsx";
import { ClubCard, ClubMark, JoinButton } from "../orbit/ClubCard.jsx";
import { pairFor } from "../orbit/EventArt.jsx";
import { compact } from "../orbit/format.js";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Plus } from "@phosphor-icons/react";

const SCOPES = [
  { key: "all", label: "Everything" },
  { key: "clubs", label: "Official clubs" },
  { key: "communities", label: "Student communities" },
];

function FeatureCard({ club, joined, onOpen, onJoin, index }) {
  const src = useImageSrc(club.cover || club.avatarUrl || null);
  const p = pairFor(club.id || club.name);
  return (
    <article className="group/f relative min-h-[300px] overflow-hidden rounded-[28px] reveal" style={{ background: p.bg, "--i": index }}>
      {src && <img src={src} alt="" className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1200ms] ease-out group-hover/f:scale-[1.05]" />}
      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
      <button type="button" onClick={() => onOpen?.(club)} className="absolute inset-0" aria-label={club.name} />
      <div className="pointer-events-none absolute inset-x-5 bottom-5 flex items-end justify-between gap-4">
        <div className="min-w-0">
          <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-white/70">#{index + 1} most joined</span>
          <h3 className="mt-1 flex items-center gap-2 font-display text-[28px] font-bold leading-tight tracking-[-0.025em] text-white">
            <span className="truncate">{club.name}</span>
            {club.official && <SealCheck size={22} weight="fill" className="shrink-0 text-[#FF8A66]" />}
          </h3>
          <p className="mt-0.5 text-[13.5px] text-white/75">{club.category} · {compact(club.members)} members</p>
        </div>
        {onJoin && (
          <span className="pointer-events-auto">
            <JoinButton joined={joined} onClick={() => onJoin(club)} light />
          </span>
        )}
      </div>
    </article>
  );
}

function ListRow({ club, joined, onOpen, onJoin }) {
  return (
    <div className="flex items-center gap-3.5 rounded-2xl p-2.5 transition-colors hover:bg-bg-raised">
      <button type="button" onClick={() => onOpen?.(club)} className="flex min-w-0 flex-1 items-center gap-3.5 text-left">
        <ClubMark club={club} size={48} />
        <span className="min-w-0">
          <span className="flex items-center gap-1.5">
            <span className="truncate text-[15px] font-semibold text-ink">{club.name}</span>
            {club.official && <SealCheck size={15} weight="fill" className="shrink-0 text-accent" />}
          </span>
          <span className="block truncate text-[12.5px] text-ink-2">{club.category} · {compact(club.members)} members</span>
        </span>
      </button>
      {onJoin && <JoinButton joined={joined} onClick={() => onJoin(club)} size="sm" />}
    </div>
  );
}

// Asking for a new community (9 Dec 2026): it opens the request form, and
// the Orbit team approves it before it goes live.
function StartCommunity({ className }) {
  const navigate = useNavigate();
  return (
    <div className={cx("flex flex-col gap-5 rounded-[28px] bg-solid p-7 text-solid-ink sm:flex-row sm:items-center sm:p-9", className)}>
      <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-accent text-accent-ink"><Plus size={26} weight="bold" /></span>
      <div className="min-w-0 flex-1">
        <h3 className="font-display text-[26px] font-bold leading-tight tracking-[-0.02em]">Can't find your people? Start them.</h3>
        <p className="mt-1.5 max-w-[52ch] text-[14px] leading-relaxed opacity-75">
          Ask for a community or register your club. The Orbit team checks every request, usually within two days, and you run it from then on.
        </p>
      </div>
      <button type="button" onClick={() => navigate("/create")}
        className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-solid-ink px-6 text-[14.5px] font-bold text-solid transition-opacity hover:opacity-90">
        Start a community<ArrowRight size={17} weight="bold" />
      </button>
    </div>
  );
}

export function ClubsDirectory({ scope, setScope, clubs, communities, onOpen, joinedIds = [], onJoin, showingSamples }) {
  const [query, setQuery] = useState("");
  const [topic, setTopic] = useState(null);

  const all = useMemo(() => [...clubs, ...communities].sort((a, b) => communityTrendScore(b) - communityTrendScore(a)), [clubs, communities]);
  const scoped = scope === "clubs" ? clubs : scope === "communities" ? communities : all;
  const topics = useMemo(() => {
    const counts = new Map();
    scoped.forEach((c) => counts.set(c.category, (counts.get(c.category) || 0) + 1));
    return CATEGORIES.filter((c) => counts.has(c.name)).map((c) => ({ name: c.name, count: counts.get(c.name) }));
  }, [scoped]);

  const q = query.trim().toLowerCase();
  const results = scoped.filter((c) =>
    (!topic || c.category === topic)
    && (!q || [c.name, c.category, c.desc].some((v) => v?.toLowerCase().includes(q))));
  const filtering = Boolean(q || topic);
  const featured = [...scoped].sort((a, b) => (b.members || 0) - (a.members || 0)).slice(0, 3);
  const alpha = [...results].sort((a, b) => (a.name || "").localeCompare(b.name || ""));
  const joinedCount = joinedIds.filter((id) => all.some((c) => c.id === id)).length;

  return (
    <Screen>
      <div className="mx-auto w-full max-w-[1400px] pb-16 lg:pt-6">
        <header className="px-5 pt-4 sm:px-8 lg:px-10">
          <p className="text-[12.5px] font-semibold text-ink-2 reveal">
            {all.length} clubs and communities{joinedCount ? ` · you're in ${joinedCount}` : ""}{showingSamples ? " · samples for now" : ""}
          </p>
          <h1 className="mt-2 font-display text-[44px] font-bold leading-[0.92] tracking-[-0.04em] text-ink reveal sm:text-[64px] lg:text-[80px]" style={{ "--i": 1 }}>
            Find your people.
          </h1>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center reveal" style={{ "--i": 2 }}>
            <label className="flex h-12 w-full max-w-[460px] items-center gap-3 rounded-full bg-bg-raised px-5 shadow-[0_0_0_1px_rgb(var(--line))] focus-within:shadow-[0_0_0_2px_rgb(var(--ink))]">
              <MagnifyingGlass size={18} weight="bold" className="shrink-0 text-ink-2" />
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search clubs and communities"
                aria-label="Search clubs and communities"
                className="h-full min-w-0 flex-1 bg-transparent text-[14.5px] text-ink outline-none placeholder:text-ink-3" />
              {query && (
                <button type="button" onClick={() => setQuery("")} aria-label="Clear" className="grid h-7 w-7 place-items-center rounded-full hover:bg-bg-sunken">
                  <X size={14} weight="bold" />
                </button>
              )}
            </label>
            <div className="no-scrollbar flex w-fit max-w-full overflow-x-auto rounded-full bg-bg-sunken p-1" role="group" aria-label="Show">
              {SCOPES.map((s) => (
                <button key={s.key} type="button" onClick={() => { setScope(s.key); setTopic(null); }} aria-pressed={scope === s.key}
                  className={cx("h-10 whitespace-nowrap rounded-full px-3.5 text-[13px] font-semibold transition-[background-color,color] duration-200 sm:px-4",
                    scope === s.key ? "bg-bg-raised text-ink shadow-[0_1px_3px_rgb(0_0_0/0.08)]" : "text-ink-2 hover:text-ink")}>
                  {s.label}
                </button>
              ))}
            </div>
          </div>
          <div className="no-scrollbar -mx-5 mt-4 flex gap-2 overflow-x-auto px-5 sm:mx-0 sm:flex-wrap sm:px-0 reveal" style={{ "--i": 3 }}>
            {topics.map((t) => (
              <button key={t.name} type="button" onClick={() => setTopic(topic === t.name ? null : t.name)} aria-pressed={topic === t.name}
                className={cx("inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-[13px] font-semibold transition-colors",
                  topic === t.name ? "bg-solid text-solid-ink" : "text-ink-2 shadow-[0_0_0_1px_rgb(var(--line))] hover:text-ink")}>
                {t.name}<span className="text-[11.5px] opacity-60 tabular">{t.count}</span>
              </button>
            ))}
          </div>
        </header>

        {!filtering && featured.length > 0 && (
          <section className="mt-10 grid gap-4 px-5 sm:px-8 md:grid-cols-3 lg:px-10">
            {featured.map((c, i) => (
              <FeatureCard key={c.id} club={c} index={i} joined={joinedIds.includes(c.id)} onOpen={onOpen} onJoin={onJoin} />
            ))}
          </section>
        )}

        {!filtering && scope === "all" && (
          <>
            {clubs.length > 0 && (
              <ScrollRow id="dir-clubs" eyebrow="The big names" title="Official clubs" count={clubs.length} className="mt-14">
                {clubs.map((c, i) => <ClubCard key={c.id} club={c} index={i} onOpen={onOpen} joined={joinedIds.includes(c.id)} onJoin={onJoin} />)}
              </ScrollRow>
            )}
            {communities.length > 0 && (
              <ScrollRow id="dir-communities" eyebrow="Started by students" title="Student communities" count={communities.length} className="mt-14">
                {communities.map((c, i) => <ClubCard key={c.id} club={c} index={i} onOpen={onOpen} joined={joinedIds.includes(c.id)} onJoin={onJoin} />)}
              </ScrollRow>
            )}
          </>
        )}

        <section className="mt-14 px-5 sm:px-8 lg:px-10" aria-labelledby="dir-all">
          <h2 id="dir-all" className="font-display text-[30px] font-bold leading-none tracking-[-0.025em] text-ink">
            {filtering ? `${results.length} found` : "A to Z"}
          </h2>
          {alpha.length === 0 ? (
            <div className="mt-6 rounded-[28px] bg-bg-raised px-6 py-14 text-center shadow-[0_0_0_1px_rgb(var(--line))]">
              <p className="font-display text-[22px] font-bold text-ink">No clubs match that</p>
              <button type="button" onClick={() => { setQuery(""); setTopic(null); }}
                className="mt-4 h-11 rounded-full bg-solid px-5 text-[14px] font-bold text-solid-ink hover:bg-solid-press">Clear search</button>
            </div>
          ) : (
            <div className="mt-5 grid gap-x-6 gap-y-1 sm:grid-cols-2 lg:grid-cols-3">
              {alpha.map((c) => <ListRow key={c.id} club={c} joined={joinedIds.includes(c.id)} onOpen={onOpen} onJoin={onJoin} />)}
            </div>
          )}
          <StartCommunity className="mt-12" />
        </section>
      </div>
    </Screen>
  );
}
