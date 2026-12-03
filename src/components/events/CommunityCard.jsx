import { useImageSrc } from "../ui/Img.jsx";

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
  const members = community.members ?? community.memberCount;
  const meta = [community.category, members != null ? `${Number(members).toLocaleString()} ${members === 1 ? "member" : "members"}` : null].filter(Boolean).join(" · ");
  const Content = community.sample ? "div" : "button";
  return (
    <article className="xp-tall xp-community">
      <Content className={community.sample ? "xp-tall-content" : "xp-tall-open xp-tall-content"}
        type={community.sample ? undefined : "button"}
        onClick={community.sample ? undefined : () => onOpen?.(community)}
        aria-label={community.sample ? undefined : community.name}>
        <span className="xp-tall-image">
          <CommunityTile community={community} />
          {community.sample && <span className="xp-community-sample">Sample</span>}
        </span>
        <span className="xp-event">
          <span className="xp-title-line">{community.name}</span>
          {meta && <span className="xp-where"><b>{meta}</b></span>}
          {community.desc && <span className="xp-desc">{community.desc}</span>}
        </span>
      </Content>
      {!community.sample && onJoin && (
        <button type="button" className="xp-home-tab xp-community-join" aria-pressed={joined}
          aria-label={`${joined ? "Leave" : "Join"} ${community.name}`}
          onClick={() => onJoin(community.id)}>
          {joined ? "Joined" : "Join"}
        </button>
      )}
    </article>
  );
}
