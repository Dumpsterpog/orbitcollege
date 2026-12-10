import { useState } from "react";
import { Camera, Plus, Trash } from "@phosphor-icons/react";
import { IMAGE_ACCEPT, pickPicture } from "../../lib/imageFile.js";
import { CATEGORIES } from "../../data/constants.js";
import { useImageSrc } from "../ui/Img.jsx";
import { cx } from "../ui/Primitives.jsx";
import { pairFor } from "../orbit/EventArt.jsx";

// The fields a community is described by, shared by its settings and by the
// request to start one, so both read and behave the same.

export const FIELD = "w-full rounded-2xl bg-bg-sunken px-4 text-[14.5px] text-ink outline-none transition-shadow placeholder:text-ink-3 focus:shadow-[0_0_0_2px_rgb(var(--ink))]";

export function FieldLabel({ children, hint, htmlFor }) {
  return (
    <div className="mb-2">
      <label htmlFor={htmlFor} className="block text-[13.5px] font-semibold text-ink">{children}</label>
      {hint && <p className="mt-0.5 text-[12.5px] leading-relaxed text-ink-2">{hint}</p>}
    </div>
  );
}

// A cover (wide) and a profile photo (square) picked together, shown the way
// the page will show them.
export function PhotoPicker({ seed, name, cover, avatar, onCover, onAvatar }) {
  const coverSrc = useImageSrc(cover?.preview || cover?.url || null);
  const avatarSrc = useImageSrc(avatar?.preview || avatar?.url || null);
  const p = pairFor(seed || name || "orbit");
  const [reading, setReading] = useState("");
  const [error, setError] = useState("");
  // HEIC from an iPhone is converted here, so the preview shows and the
  // upload works in every browser (lib/imageFile.js).
  const pick = (cb, which) => async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setError(""); setReading(which);
    try { cb(await pickPicture(file)); } catch (err) { setError(err.message); }
    setReading("");
  };
  return (
    <div>
      <label className="group relative block aspect-[5/2] cursor-pointer overflow-hidden rounded-[22px]" style={{ background: p.bg }}>
        {coverSrc ? <img src={coverSrc} alt="" className="h-full w-full object-cover" /> : (
          <svg className="absolute -right-8 -top-14 h-56 w-56" viewBox="0 0 200 200" aria-hidden="true">
            <ellipse cx="100" cy="100" rx="92" ry="36" fill="none" stroke={p.ring} strokeWidth="3" transform="rotate(-24 100 100)" />
            <circle cx="100" cy="100" r="56" fill="none" stroke={p.ring} strokeWidth="3" />
          </svg>
        )}
        <span className="absolute inset-0 bg-black/0 transition-colors group-hover:bg-black/20" />
        <span className="absolute right-3 top-3 inline-flex h-9 items-center gap-1.5 rounded-full bg-black/55 px-3.5 text-[12.5px] font-semibold text-white backdrop-blur-md">
          <Camera size={15} weight="bold" />{reading === "cover" ? "Opening the photo…" : coverSrc ? "Change cover" : "Add a cover photo"}
        </span>
        <input type="file" accept={IMAGE_ACCEPT} className="hidden" onChange={pick(onCover, "cover")} />
      </label>
      <div className="-mt-9 ml-4 flex items-end gap-3">
        <label className="relative grid h-[76px] w-[76px] shrink-0 cursor-pointer place-items-center overflow-hidden rounded-[22px] font-display text-[30px] font-bold ring-4 ring-bg-raised"
          style={{ background: p.bg, color: p.ink }}>
          {avatarSrc ? <img src={avatarSrc} alt="" className="h-full w-full object-cover" /> : (name || "?").trim().charAt(0).toUpperCase()}
          <span className="absolute bottom-1 right-1 grid h-6 w-6 place-items-center rounded-full bg-black/60 text-white"><Camera size={13} weight="bold" /></span>
          <input type="file" accept={IMAGE_ACCEPT} className="hidden" onChange={pick(onAvatar, "avatar")} />
        </label>
        <p className="pb-1 text-[12.5px] text-ink-2">{reading === "avatar" ? "Opening the photo…" : "Profile photo: a logo works best."}</p>
      </div>
      {error && <p role="alert" className="mt-3 text-[13px] text-danger">{error}</p>}
    </div>
  );
}

export function CategoryPicker({ value, onChange }) {
  return (
    <div className="flex flex-wrap gap-2">
      {CATEGORIES.map((cat) => (
        <button key={cat.name} type="button" onClick={() => onChange(cat.name)} aria-pressed={value === cat.name}
          className={cx("h-9 rounded-full px-3.5 text-[13px] font-semibold transition-colors",
            value === cat.name ? "bg-solid text-solid-ink" : "text-ink-2 shadow-[0_0_0_1px_rgb(var(--line))] hover:text-ink")}>
          {cat.name}
        </button>
      ))}
    </div>
  );
}

export const RULE_IDEAS = [
  { title: "Be kind", body: "Disagree with ideas, not people." },
  { title: "Stay on topic", body: "Keep posts about what this community is for." },
  { title: "No spam or selling", body: "Ask the leaders before promoting anything." },
];

// How long a rule may be. The title was 80 characters and the explanation a
// one-line box of 300, which testers found too tight (10 Dec 2026). Kept in
// step with db.submitCommunityRequest.
export const RULE_TITLE_MAX = 120;
export const RULE_BODY_MAX = 1000;

// Shown once a field is most of the way to its limit.
function Count({ value, max }) {
  const n = (value || "").length;
  if (n < max * 0.8) return null;
  return <span className={cx("shrink-0 px-2 text-[11.5px] tabular", n >= max ? "text-danger" : "text-ink-3")}>{n}/{max}</span>;
}

export function RulesEditor({ rules, onChange, max = 10 }) {
  const set = (i, patch) => onChange(rules.map((r, j) => (j === i ? { ...r, ...patch } : r)));
  // The explanation grows with what is typed, up to eight lines.
  const grow = (el) => { if (!el) return; el.style.height = "auto"; el.style.height = `${Math.min(el.scrollHeight, 8 * 21 + 16)}px`; };
  return (
    <div className="space-y-2">
      {rules.map((r, i) => (
        <div key={i} className="flex gap-2 rounded-2xl bg-bg-sunken p-2">
          <span className="mt-2 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-bg-raised text-[12px] font-bold text-ink-2 tabular">{i + 1}</span>
          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex items-center rounded-xl focus-within:bg-bg-raised">
              <input value={r.title} onChange={(e) => set(i, { title: e.target.value })} maxLength={RULE_TITLE_MAX} placeholder="The rule, in a few words"
                aria-label={`Rule ${i + 1}`}
                className="h-9 min-w-0 flex-1 bg-transparent px-2 text-[14px] font-semibold text-ink outline-none placeholder:text-ink-3" />
              <Count value={r.title} max={RULE_TITLE_MAX} />
            </div>
            <div className="rounded-xl focus-within:bg-bg-raised">
              <textarea value={r.body || ""} rows={1} ref={grow}
                onChange={(e) => { set(i, { body: e.target.value }); grow(e.target); }}
                maxLength={RULE_BODY_MAX} placeholder="What it means (optional)" aria-label={`What rule ${i + 1} means`}
                className="block w-full resize-none bg-transparent px-2 py-2 text-[13px] leading-[21px] text-ink-2 outline-none placeholder:text-ink-3" />
              {(r.body || "").length >= RULE_BODY_MAX * 0.8 && <div className="flex justify-end pb-1"><Count value={r.body} max={RULE_BODY_MAX} /></div>}
            </div>
          </div>
          <button type="button" onClick={() => onChange(rules.filter((_, j) => j !== i))} aria-label={`Remove rule ${i + 1}`}
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-ink-3 transition-colors hover:bg-bg-raised hover:text-danger">
            <Trash size={16} />
          </button>
        </div>
      ))}
      <div className="flex flex-wrap gap-2">
        {rules.length < max && (
          <button type="button" onClick={() => onChange([...rules, { title: "", body: "" }])}
            className="inline-flex h-9 items-center gap-1.5 rounded-full px-3.5 text-[13px] font-semibold text-ink shadow-[0_0_0_1px_rgb(var(--line))] hover:bg-bg-sunken">
            <Plus size={15} weight="bold" />Add a rule
          </button>
        )}
        {rules.length === 0 && RULE_IDEAS.map((idea) => (
          <button key={idea.title} type="button" onClick={() => onChange([...rules, idea])}
            className="h-9 rounded-full px-3.5 text-[13px] font-medium text-ink-2 hover:bg-bg-sunken hover:text-ink">
            + {idea.title}
          </button>
        ))}
      </div>
    </div>
  );
}

// Who can join and who can post, as two pairs of choices. Shared by the
// request to start a community and its settings (10 Dec 2026).
export const JOIN_CHOICES = [
  { key: "public", title: "Anyone can join", body: "Students join with one tap." },
  { key: "private", title: "Only people you approve", body: "Students ask to join; you or your admins let them in." },
];
export const POST_CHOICES = [
  { key: "everyone", title: "Every member", body: "Anyone who has joined can post." },
  { key: "leaders", title: "Only leaders", body: "You and your admins post; members read, react and chat." },
];

function Choice({ options, value, onChange, label }) {
  return (
    <div className="grid gap-2 sm:grid-cols-2" role="radiogroup" aria-label={label}>
      {options.map((o) => {
        const on = value === o.key;
        return (
          <button key={o.key} type="button" role="radio" aria-checked={on} onClick={() => onChange(o.key)}
            className={cx("flex items-start gap-3 rounded-2xl p-3.5 text-left transition-shadow",
              on ? "bg-bg-raised shadow-[0_0_0_2px_rgb(var(--ink))]" : "bg-bg-sunken hover:shadow-[0_0_0_1px_rgb(var(--line-strong))]")}>
            <span className={cx("mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full",
              on ? "bg-solid" : "shadow-[inset_0_0_0_1.5px_rgb(var(--line-strong))]")}>
              {on && <span className="h-2 w-2 rounded-full bg-solid-ink" />}
            </span>
            <span className="min-w-0">
              <span className="block text-[14px] font-semibold text-ink">{o.title}</span>
              <span className="mt-0.5 block text-[12.5px] leading-relaxed text-ink-2">{o.body}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}

export function AccessPicker({ privacy, onPrivacy, leadersOnly, onLeadersOnly }) {
  return (
    <div className="space-y-5">
      <div>
        <FieldLabel>Who can join</FieldLabel>
        <Choice label="Who can join" options={JOIN_CHOICES} value={privacy} onChange={onPrivacy} />
      </div>
      <div>
        <FieldLabel hint="The chat stays open to every member either way.">Who can post</FieldLabel>
        <Choice label="Who can post" options={POST_CHOICES} value={leadersOnly ? "leaders" : "everyone"}
          onChange={(k) => onLeadersOnly(k === "leaders")} />
      </div>
    </div>
  );
}
