import { Check, Clock, LockSimple, Plus, SealCheck } from "@phosphor-icons/react";
import { useOrbitOptional } from "../../context/OrbitContext.jsx";
import { cx } from "../ui/Primitives.jsx";
import { useImageSrc } from "../ui/Img.jsx";
import { pairFor } from "./EventArt.jsx";
import { compact } from "./format.js";

export function ClubMark({ club, size = 48, className }) {
  const src = useImageSrc(club.avatarUrl || null);
  const p = pairFor(club.id || club.name);
  return (
    <span
      className={cx("grid shrink-0 place-items-center overflow-hidden rounded-2xl font-display font-bold", className)}
      style={{ width: size, height: size, background: p.bg, color: p.ink, fontSize: size * 0.42 }}
    >
      {src ? <img src={src} alt="" className="h-full w-full object-cover" /> : (club.name || "?").trim().charAt(0).toUpperCase()}
    </span>
  );
}

function Cover({ club }) {
  const src = useImageSrc(club.cover || club.avatarUrl || null);
  const p = pairFor(club.id || club.name);
  return (
    <span className="absolute inset-0 overflow-hidden" style={{ background: p.bg }}>
      {src ? (
        <img src={src} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-[900ms] ease-out group-hover/club:scale-[1.06]" />
      ) : (
        <svg className="absolute -right-6 -top-10 h-48 w-48" viewBox="0 0 200 200" aria-hidden="true">
          <ellipse cx="100" cy="100" rx="92" ry="36" fill="none" stroke={p.ring} strokeWidth="3" transform="rotate(-24 100 100)" />
          <circle cx="100" cy="100" r="56" fill="none" stroke={p.ring} strokeWidth="3" />
        </svg>
      )}
      <span className="absolute inset-0 bg-gradient-to-t from-black/35 to-transparent" />
    </span>
  );
}

export function JoinButton({ joined, onClick, className, size = "md", light = false, requested = false, isPrivate = false }) {
  const soft = joined || requested;
  return (
    <button
      type="button"
      onClick={(e) => { e.stopPropagation(); onClick?.(); }}
      aria-pressed={soft}
      className={cx(
        "inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full font-semibold transition-[background-color,color,transform] duration-200 active:scale-95",
        size === "sm" ? "h-8 px-3 text-[12.5px]" : "h-9 px-4 text-[13px]",
        light
          ? (soft ? "bg-white/20 text-white backdrop-blur-md hover:bg-white/30" : "bg-white text-[#111113] hover:bg-white/90")
          : (soft ? "bg-bg-sunken text-ink hover:bg-line" : "bg-solid text-solid-ink hover:bg-solid-press"),
        className
      )}
    >
      {joined ? <Check size={14} weight="bold" /> : requested ? <Clock size={14} weight="bold" /> : isPrivate ? <LockSimple size={14} weight="bold" /> : <Plus size={14} weight="bold" />}
      {joined ? "Joined" : requested ? "Requested" : isPrivate ? "Ask to join" : "Join"}
    </button>
  );
}

export function ClubCard({ club, onOpen, joined, onJoin, index = 0, className }) {
  const o = useOrbitOptional();
  const requested = !joined && !!o?.requestedIds?.includes(club.id);
  const isPrivate = club.privacy === "private";
  return (
    <article
      className={cx("group/club relative w-[268px] shrink-0 snap-start overflow-hidden rounded-[22px] bg-bg-raised shadow-[0_0_0_1px_rgb(var(--line))] reveal sm:w-[288px]", className)}
      style={{ "--i": Math.min(index, 8) }}
    >
      <button type="button" onClick={() => onOpen?.(club)} className="block w-full text-left" aria-label={club.name}>
        <span className="relative block aspect-[16/9]"><Cover club={club} /></span>
        <span className="relative block px-4 pb-4">
          <ClubMark club={club} size={52} className="-mt-7 ring-4 ring-bg-raised" />
          <span className="mt-2.5 flex items-center gap-1.5">
            <span className="truncate font-display text-[18px] font-semibold tracking-[-0.01em] text-ink">{club.name}</span>
            {club.official && <SealCheck size={17} weight="fill" className="shrink-0 text-accent" aria-label="Official club" />}
          </span>
          <span className="mt-0.5 block text-[12.5px] text-ink-2">
            {club.category} · {compact(club.members)} {club.members === 1 ? "member" : "members"}
          </span>
          {club.desc && <span className="mt-2 block text-[13px] leading-relaxed text-ink-2 line-clamp-2 min-h-[2.6em]">{club.desc}</span>}
        </span>
      </button>
      {onJoin && (
        <div className="flex items-center justify-between border-t border-line px-4 py-3">
          <span className="inline-flex items-center gap-1 text-[12px] font-medium text-ink-3">
            {isPrivate && <LockSimple size={12} weight="bold" aria-label="Private" />}
            {club.official ? "Official club" : "Student community"}
          </span>
          <JoinButton joined={joined} requested={requested} isPrivate={isPrivate} onClick={() => onJoin(club)} size="sm" />
        </div>
      )}
    </article>
  );
}
