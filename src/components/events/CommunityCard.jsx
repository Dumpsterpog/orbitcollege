import { useImageSrc } from "../ui/Img.jsx";
import { useOrbitOptional } from "../../context/OrbitContext.jsx";
import { joinState } from "../community/joinLabel.js";

const TILE_COLORS = [["#ab46dd", "#f31a7c"], ["#f31a7c", "#f8712b"], ["#f8712b", "#eaab26"], ["#5b6cff", "#ab46dd"], ["#14b8a6", "#5b6cff"]];

function CommunityTile({ community }) {
  const src = useImageSrc(community.avatarUrl || community.logo || null);
  const name = community.name || "Community";
  if (src) return <img src={src} alt="" loading="lazy" decoding="async" draggable={false} />;
  const [from, to] = TILE_COLORS[[...name].reduce((n, ch) => n + ch.charCodeAt(0), 0) % TILE_COLORS.length];
  return (
    <span className="xp-community-initial" style={{ background: `linear-gradient(135deg, ${from}, ${to})` }}>
      {name.trim().charAt(0).toUpperCase()}
    </span>
  );
}

export function CommunityCard({ community, onOpen, joined = false, onJoin }) {
  const o = useOrbitOptional();
  const st = joinState(community, joined ? [community.id] : [], o?.requestedIds || []);
  const members = community.members ?? community.memberCount;
  const meta = [community.category, members != null ? `${Number(members).toLocaleString()} ${members === 1 ? "member" : "members"}` : null].filter(Boolean).join(" · ");
  return (
    <article className="xp-tall xp-community">
      <button className="xp-tall-open xp-tall-content" type="button"
        onClick={() => onOpen?.(community)} aria-label={community.name}>
        <span className="xp-tall-image">
          <CommunityTile community={community} />
        </span>
        <span className="xp-event">
          <span className="xp-title-line">{community.name}</span>
          {meta && <span className="xp-where"><b>{meta}</b></span>}
          {community.desc && <span className="xp-desc">{community.desc}</span>}
        </span>
      </button>
      {onJoin && (
        <button type="button" className="xp-home-tab xp-community-join" aria-pressed={joined || st.requested}
          aria-label={`${joined ? "Leave" : st.requested ? "Take back your request to join" : st.isPrivate ? "Ask to join" : "Join"} ${community.name}`}
          onClick={() => onJoin(community.id)}>
          {st.label}
        </button>
      )}
    </article>
  );
}
