import { useState } from "react";
import { useImageSrc } from "../ui/Img.jsx";
import { cx } from "../ui/Primitives.jsx";

// An event's picture. With no picture (or one that fails to load) it draws a
// type poster instead, in one of a few colour pairs picked from the event's id,
// so the same event always gets the same poster.

const PAIRS = [
  { bg: "#F04E23", ink: "#FFF4EC", ring: "rgba(255,244,236,.35)" },
  { bg: "#141416", ink: "#F4F3EF", ring: "rgba(240,78,35,.75)" },
  { bg: "#1B45D8", ink: "#F1F4FF", ring: "rgba(241,244,255,.32)" },
  { bg: "#F3C33C", ink: "#17150F", ring: "rgba(23,21,15,.28)" },
  { bg: "#0F6E58", ink: "#EAFBF4", ring: "rgba(234,251,244,.3)" },
  { bg: "#E9DFCF", ink: "#1A1712", ring: "rgba(240,78,35,.7)" },
  { bg: "#FF8DBB", ink: "#2A0E19", ring: "rgba(42,14,25,.26)" },
];

const hash = (s = "") => [...String(s)].reduce((n, ch) => (n * 31 + ch.charCodeAt(0)) >>> 0, 7);

export function pairFor(id) {
  return PAIRS[hash(id) % PAIRS.length];
}

export function TypePoster({ event, className, size = "md", plain = false }) {
  const p = pairFor(event?.id || event?.title);
  const words = String(event?.title || "Orbit").split(" ");
  const big = size === "lg";
  return (
    <div className={cx("absolute inset-0 overflow-hidden", className)} style={{ background: p.bg, color: p.ink }}>
      <svg className="absolute -right-[18%] -top-[14%] w-[90%] opacity-90" viewBox="0 0 200 200" aria-hidden="true">
        <ellipse cx="100" cy="100" rx="92" ry="38" fill="none" stroke={p.ring} strokeWidth="2.5" transform="rotate(-24 100 100)" />
        <ellipse cx="100" cy="100" rx="60" ry="60" fill="none" stroke={p.ring} strokeWidth="2.5" />
        <circle cx="178" cy="66" r="7" fill={p.ink} />
      </svg>
      {!plain && <div className={cx("absolute inset-0 flex flex-col justify-between", big ? "p-8" : "px-4 pb-12 pt-[74px]")}>
        <span className={cx("font-semibold uppercase tracking-[0.14em] opacity-80", big ? "text-xs" : "text-[10px]")}>
          {event?.category || "Event"}
        </span>
        <span
          className={cx("font-display font-extrabold leading-[0.92] tracking-[-0.03em] break-words", big ? "text-6xl" : "text-[28px]")}
          style={{ hyphens: "auto" }}
        >
          {words.map((w, i) => <span key={i} className="block">{w}</span>)}
        </span>
      </div>}
    </div>
  );
}

export function EventArt({ event, className, imgClassName, size, eager = false, plain = false }) {
  const raw = event?.imageUrl || event?.image || null;
  const src = useImageSrc(raw);
  const [failed, setFailed] = useState(false);
  const showType = !raw || failed;
  return (
    <div className={cx(/\babsolute\b/.test(className || "") ? "" : "relative", "overflow-hidden bg-bg-sunken", className)}>
      {showType ? (
        <TypePoster event={event} size={size} plain={plain} />
      ) : src ? (
        <img
          src={src}
          alt=""
          loading={eager ? "eager" : "lazy"}
          decoding="async"
          draggable={false}
          onError={() => setFailed(true)}
          className={cx("absolute inset-0 h-full w-full object-cover", imgClassName)}
        />
      ) : (
        <span className="absolute inset-0 skeleton-shimmer" />
      )}
    </div>
  );
}
