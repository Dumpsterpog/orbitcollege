import { useMemo, useState } from "react";
import {
  Camera, DotsThree, Fire, LockSimple, Megaphone, PushPin, ShareNetwork, Trash, X,
} from "@phosphor-icons/react";
import { Avatar, cx } from "../ui/Primitives.jsx";
import { IMAGE_ACCEPT, pickPicture } from "../../lib/imageFile.js";
import { Img } from "../ui/Img.jsx";
import { PostComments } from "../Common.jsx";
import { Pill, SolidButton } from "./Sheet.jsx";

const SORTS = [
  { key: "hot", label: "Hot" },
  { key: "new", label: "New" },
  { key: "top", label: "Top" },
];

function Composer({ myName, name, leader, onPost, busy, composerRef }) {
  const [draft, setDraft] = useState("");
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [announce, setAnnounce] = useState(false);
  const [photoError, setPhotoError] = useState("");
  const can = (draft.trim() || file) && !busy;

  const submit = async () => {
    if (!can) return;
    const ok = await onPost({ text: draft.trim(), file, announcement: leader && announce });
    if (ok !== false) { setDraft(""); setFile(null); setPreview(null); setAnnounce(false); }
  };

  return (
    <div className="rounded-[22px] bg-bg-raised p-4 shadow-[0_0_0_1px_rgb(var(--line))] sm:p-5">
      <div className="flex gap-3">
        <Avatar name={myName} size={40} />
        <div className="min-w-0 flex-1">
          <textarea ref={composerRef} value={draft} onChange={(e) => setDraft(e.target.value)} rows={2} maxLength={2000}
            onKeyDown={(e) => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) submit(); }}
            placeholder={announce ? `Tell everyone in ${name}…` : `Share something with ${name}…`}
            className="block w-full resize-none bg-transparent py-2 text-[15px] leading-relaxed text-ink outline-none placeholder:text-ink-3" />
          {preview && (
            <div className="relative mt-2 overflow-hidden rounded-2xl">
              <img src={preview} alt="" className="max-h-80 w-full object-cover" />
              <button type="button" onClick={() => { setFile(null); setPreview(null); }} aria-label="Remove photo"
                className="absolute right-2 top-2 grid h-8 w-8 place-items-center rounded-full bg-black/60 text-white backdrop-blur-sm">
                <X size={15} weight="bold" />
              </button>
            </div>
          )}
        </div>
      </div>
      {photoError && <p role="alert" className="mt-2 text-[13px] text-danger">{photoError}</p>}
      <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-line pt-3">
        <label title="Add a photo"
          className="grid h-10 w-10 cursor-pointer place-items-center rounded-full text-ink-2 transition-colors hover:bg-bg-sunken hover:text-ink">
          <Camera size={20} />
          <input type="file" accept={IMAGE_ACCEPT} className="hidden" onChange={async (e) => {
            const f = e.target.files?.[0];
            e.target.value = "";
            if (!f) return;
            try { const picked = await pickPicture(f); setFile(picked.file); setPreview(picked.preview); setPhotoError(""); }
            catch (err) { setPhotoError(err.message); }
          }} />
        </label>
        {leader && (
          <button type="button" onClick={() => setAnnounce((v) => !v)} aria-pressed={announce}
            className={cx("inline-flex h-10 items-center gap-2 rounded-full px-3.5 text-[13px] font-semibold transition-colors",
              announce ? "bg-accent-wash text-accent" : "text-ink-2 hover:bg-bg-sunken hover:text-ink")}>
            <Megaphone size={18} weight={announce ? "fill" : "regular"} />Announcement
          </button>
        )}
        <span className="ml-auto hidden text-[12px] text-ink-3 sm:inline">Ctrl + Enter</span>
        <SolidButton onClick={submit} disabled={!can} className="ml-auto h-10 px-5 sm:ml-0">{busy ? "Posting…" : "Post"}</SolidButton>
      </div>
    </div>
  );
}

function PostMenu({ canPin, canDelete, pinned, onPin, onDelete }) {
  const [open, setOpen] = useState(false);
  if (!canPin && !canDelete) return null;
  return (
    <div className="relative shrink-0">
      <button type="button" onClick={() => setOpen((v) => !v)} aria-label="Post options" aria-expanded={open}
        className="grid h-9 w-9 place-items-center rounded-full text-ink-3 transition-colors hover:bg-bg-sunken hover:text-ink">
        <DotsThree size={20} weight="bold" />
      </button>
      {open && (
        <>
          <button type="button" aria-hidden="true" tabIndex={-1} className="fixed inset-0 z-10 cursor-default" onClick={() => setOpen(false)} />
          <div role="menu" className="absolute right-0 top-10 z-20 w-48 rounded-2xl bg-bg-raised p-1.5 shadow-pop animate-pop">
            {canPin && (
              <button type="button" role="menuitem" onClick={() => { setOpen(false); onPin(); }}
                className="flex h-10 w-full items-center gap-2.5 rounded-xl px-3 text-left text-[13.5px] font-medium text-ink hover:bg-bg-sunken">
                <PushPin size={17} />{pinned ? "Unpin" : "Pin to the top"}
              </button>
            )}
            {canDelete && (
              <button type="button" role="menuitem" onClick={() => { setOpen(false); onDelete(); }}
                className="flex h-10 w-full items-center gap-2.5 rounded-xl px-3 text-left text-[13.5px] font-medium text-danger hover:bg-danger-wash">
                <Trash size={17} />Delete post
              </button>
            )}
          </div>
        </>
      )}
    </div>
  );
}

function PostItem({ p, c, roleFor, sparked, onSpark, onShare, onPin, onDelete, leader, authUserId, myName, onBlocked }) {
  const role = roleFor(p.authorId);
  const mine = p.authorId === authUserId;
  const special = p.announcement || p.pinned;
  return (
    <article className={cx(
      "rounded-[22px] bg-bg-raised p-4 sm:p-5",
      special ? "shadow-[0_0_0_1.5px_rgb(var(--accent)/0.45)]" : "shadow-[0_0_0_1px_rgb(var(--line))]"
    )}>
      {special && (
        <p className="mb-3 inline-flex items-center gap-1.5 text-[11.5px] font-bold uppercase tracking-[0.12em] text-accent">
          {p.announcement ? <Megaphone size={14} weight="fill" /> : <PushPin size={14} weight="fill" />}
          {p.announcement ? "Announcement" : "Pinned"}
        </p>
      )}
      <div className="flex items-start gap-3">
        <Avatar name={p.who} size={42} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="truncate text-[14.5px] font-bold text-ink">{p.who}</span>
            {role !== "Member" && <Pill tone={role === "Owner" ? "ink" : "default"}>{role}</Pill>}
            {mine && role === "Member" && <Pill>You</Pill>}
            <span className="text-[12.5px] text-ink-3">{p.time}</span>
          </div>
          {p.text && <p className="mt-1.5 whitespace-pre-wrap break-words text-[15px] leading-[1.6] text-ink">{p.text}</p>}
        </div>
        <PostMenu canPin={leader} canDelete={mine || leader} pinned={p.pinned} onPin={() => onPin(p)} onDelete={() => onDelete(p)} />
      </div>
      {p.imageUrl && <Img src={p.imageUrl} loading="lazy" className="mt-3 max-h-[540px] w-full rounded-2xl object-cover" />}
      <div className="mt-3.5 flex flex-wrap items-center gap-1.5">
        <button type="button" onClick={() => onSpark(p.id)} aria-pressed={sparked}
          className={cx("inline-flex h-9 items-center gap-1.5 rounded-full px-3.5 text-[13px] font-semibold transition-colors",
            sparked ? "bg-accent-wash text-accent" : "bg-bg-sunken text-ink-2 hover:text-ink")}>
          <Fire size={16} weight={sparked ? "fill" : "regular"} /><span className="tabular">{p.sparks || 0}</span>
        </button>
        <PostComments communityId={c.id} postId={p.id} count={p.comments} authUserId={authUserId} myName={myName}
          canWrite={!!authUserId} onBlocked={onBlocked} />
        <button type="button" onClick={() => onShare(p)}
          className="ml-auto inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-[13px] font-semibold text-ink-2 transition-colors hover:bg-bg-sunken hover:text-ink">
          <ShareNetwork size={16} /><span className="hidden sm:inline">Share</span>
        </button>
      </div>
    </article>
  );
}

export function CommunityPosts({
  c, event, posts, joined, canPost, leader, roleFor, sparkIds, onSpark, onShare, onPin, onDelete,
  onPost, posting, authUserId, myName, onBlocked, onJoin, composerRef, closed = false, requested = false,
}) {
  const [sort, setSort] = useState("hot");

  const ordered = useMemo(() => {
    const byNew = (a, b) => (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0);
    const byTop = (a, b) => (b.sparks || 0) - (a.sparks || 0) || byNew(a, b);
    const heat = (x) => (x.sparks || 0) / Math.pow(Math.max(1, (Date.now() - (x.createdAt?.getTime() || 0)) / 3600e3) + 2, 0.6);
    const byHot = (a, b) => heat(b) - heat(a) || byNew(a, b);
    const cmp = sort === "new" ? byNew : sort === "top" ? byTop : byHot;
    // Pinned first, then this week's announcements, then the rest by the sort.
    const week = Date.now() - 7 * 24 * 3600e3;
    const top = posts.filter((p) => p.pinned).sort(byNew);
    const news = posts.filter((p) => !p.pinned && p.announcement && (p.createdAt?.getTime() || 0) > week).sort(byNew);
    const rest = posts.filter((p) => !top.includes(p) && !news.includes(p)).sort(cmp);
    return [...top, ...news, ...rest];
  }, [posts, sort]);

  return (
    <div className="space-y-4">
      {!event && joined && canPost && (
        <Composer myName={myName} name={c.name} leader={leader} onPost={onPost} busy={posting} composerRef={composerRef} />
      )}
      {!event && joined && !canPost && (
        <p className="rounded-[22px] bg-bg-sunken px-5 py-4 text-[14px] text-ink-2">Only the leaders of {c.name} post here. Chat is open to everyone in it.</p>
      )}
      {!event && !joined && !closed && (
        <div className="flex flex-col items-start gap-3 rounded-[22px] bg-bg-raised p-5 shadow-[0_0_0_1px_rgb(var(--line))] sm:flex-row sm:items-center">
          <p className="min-w-0 flex-1 text-[14.5px] leading-relaxed text-ink-2">
            <span className="font-semibold text-ink">Join {c.name}</span> to post, chat and hear the announcements first.
          </p>
          <SolidButton onClick={onJoin} className="h-10 px-5">Join</SolidButton>
        </div>
      )}
      {!event && closed && (
        <div className="rounded-[22px] px-6 py-14 text-center shadow-[0_0_0_1px_rgb(var(--line))]">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-bg-sunken text-ink-2"><LockSimple size={24} /></span>
          <p className="mt-4 font-display text-[22px] font-bold text-ink">{requested ? "You've asked to join" : "This community is private"}</p>
          <p className="mx-auto mt-2 max-w-[40ch] text-[14px] leading-relaxed text-ink-2">
            {requested
              ? `A leader of ${c.name} will let you in. Its posts and chat open to you then.`
              : `Its posts and chat are for members. Ask to join and a leader of ${c.name} will let you in.`}
          </p>
          <SolidButton onClick={onJoin} className="mx-auto mt-5 h-10 px-5">{requested ? "Take the request back" : "Ask to join"}</SolidButton>
        </div>
      )}

      {ordered.length > 1 && (
        <div className="flex items-center gap-3 pt-1">
          <div className="flex rounded-full bg-bg-sunken p-1" role="group" aria-label="Sort posts">
            {SORTS.map((s) => (
              <button key={s.key} type="button" onClick={() => setSort(s.key)} aria-pressed={sort === s.key}
                className={cx("h-8 rounded-full px-3.5 text-[12.5px] font-semibold transition-colors",
                  sort === s.key ? "bg-bg-raised text-ink shadow-[0_1px_3px_rgb(0_0_0/0.08)]" : "text-ink-2 hover:text-ink")}>
                {s.label}
              </button>
            ))}
          </div>
          <span className="ml-auto text-[12.5px] text-ink-3 tabular">{ordered.length} posts</span>
        </div>
      )}

      {closed ? null : ordered.length === 0 ? (
        <div className="rounded-[22px] px-6 py-14 text-center shadow-[0_0_0_1px_rgb(var(--line))]">
          <p className="font-display text-[22px] font-bold text-ink">{event ? "No announcements yet" : "Nothing posted yet"}</p>
          <p className="mx-auto mt-2 max-w-[38ch] text-[14px] leading-relaxed text-ink-2">
            {event ? "Updates about the event will show up here."
              : joined && canPost ? "Start it off: say hello, share a photo from the last meet, or ask what people want next."
                : "The first posts will show up here."}
          </p>
        </div>
      ) : ordered.map((p) => (
        <PostItem key={p.id} p={p} c={c} roleFor={roleFor} sparked={sparkIds.includes(p.id)} onSpark={onSpark}
          onShare={onShare} onPin={onPin} onDelete={onDelete} leader={leader} authUserId={authUserId} myName={myName} onBlocked={onBlocked} />
      ))}
    </div>
  );
}

