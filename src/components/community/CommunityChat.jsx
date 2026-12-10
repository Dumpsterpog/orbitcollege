import { useEffect, useRef, useState } from "react";
import { ChatCircle, PaperPlaneRight, PushPin, Smiley, Trash, Camera } from "@phosphor-icons/react";
import { Avatar, cx } from "../ui/Primitives.jsx";
import { Img } from "../ui/Img.jsx";
import * as db from "../../lib/db.js";

// The community's live chat. Members only (the rules keep it that way): a
// visitor sees why it is empty rather than an empty box.
export function CommunityChat({ c, event, joined, requested = false, messages, authUserId, myName, leader, onPin, onDelete, onJoin }) {
  const [draft, setDraft] = useState("");
  const [stickersOpen, setStickersOpen] = useState(false);
  const [stickers, setStickers] = useState(null);
  const [uploading, setUploading] = useState(false);
  const listRef = useRef(null);
  const pinned = messages.find((m) => m.pinned);

  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages.length]);

  const send = async () => {
    const t = draft.trim();
    if (!t || !authUserId) return;
    setDraft("");
    try { await db.sendMessage({ communityId: c.id, authorId: authUserId, authorName: myName, text: t }); }
    catch { setDraft(t); }
  };
  const openStickers = async () => {
    setStickersOpen((v) => !v);
    if (stickers === null) {
      const rows = await db.fetchStickers().catch(() => []);
      setStickers(rows.map((r) => ({ id: r.id, url: r.url })));
    }
  };
  const sendSticker = async (s) => {
    setStickersOpen(false);
    try { await db.sendMessage({ communityId: c.id, authorId: authUserId, authorName: myName, text: "", imageUrl: s.url }); }
    catch { /* the list stays the source of truth */ }
  };
  const addSticker = async (file) => {
    if (!authUserId || !file) return;
    setUploading(true);
    try {
      const { url } = await db.uploadImage("stickers", file, authUserId);
      const made = await db.addSticker({ url, authorId: authUserId });
      setStickers((prev) => [{ id: made.id, url }, ...(prev || [])]);
    } catch { /* leave the picker as it was */ }
    setUploading(false);
  };

  if (!joined) {
    return (
      <div className="grid place-items-center rounded-[22px] px-6 py-16 text-center shadow-[0_0_0_1px_rgb(var(--line))]">
        <div>
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-bg-sunken text-ink-2"><ChatCircle size={26} /></span>
          <p className="mt-4 font-display text-[22px] font-bold text-ink">The chat is for members</p>
          <p className="mx-auto mt-2 max-w-[36ch] text-[14px] leading-relaxed text-ink-2">
            {event ? "Register for the event and the chat opens to you."
              : requested ? `You've asked to join. The chat opens once a leader of ${c.name} lets you in.`
                : c.privacy === "private" ? `${c.name} is private. Ask to join and a leader will let you in.`
                  : `Join ${c.name} to read and send messages.`}
          </p>
          {!event && (
            <button type="button" onClick={onJoin}
              className="mt-5 h-11 rounded-full bg-solid px-6 text-[14px] font-bold text-solid-ink transition-colors hover:bg-solid-press">
              {requested ? "Take the request back" : c.privacy === "private" ? "Ask to join" : "Join to chat"}
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-[min(70vh,640px)] flex-col overflow-hidden rounded-[22px] bg-bg-raised shadow-[0_0_0_1px_rgb(var(--line))]">
      {pinned && (
        <div className="flex items-start gap-2.5 border-b border-line bg-accent-wash/60 px-4 py-3">
          <PushPin size={15} weight="fill" className="mt-0.5 shrink-0 text-accent" />
          <div className="min-w-0 flex-1">
            <p className="text-[11.5px] font-bold text-accent">Pinned by the leaders · {pinned.who}</p>
            <p className="truncate text-[13px] text-ink-2">{pinned.text || "A sticker"}</p>
          </div>
          {leader && <button type="button" onClick={() => onPin(pinned)} className="shrink-0 text-[12px] font-semibold text-ink-2 hover:text-ink">Unpin</button>}
        </div>
      )}
      <div ref={listRef} className="no-scrollbar flex flex-1 flex-col gap-1.5 overflow-y-auto px-4 py-4">
        {messages.length === 0 && (
          <div className="m-auto text-center">
            <p className="font-display text-[20px] font-bold text-ink">Say hello</p>
            <p className="mt-1 text-[13.5px] text-ink-2">Nothing has been said here yet.</p>
          </div>
        )}
        {messages.map((m, i) => {
          const mine = !!authUserId && m.authorId === authUserId;
          const runOn = i > 0 && messages[i - 1].authorId === m.authorId;
          // The face sits by the last message of a run, as in a messaging app.
          const runEnds = i === messages.length - 1 || messages[i + 1].authorId !== m.authorId;
          return (
            <div key={m.id} className={cx("group flex gap-2", mine && "flex-row-reverse", !runOn && i > 0 && "mt-2.5")}>
              {!mine && <span className={cx("shrink-0 self-end", !runEnds && "invisible")}><Avatar name={m.who} size={28} /></span>}
              <div className={cx("flex min-w-0 max-w-[78%] flex-col", mine && "items-end")}>
                {!runOn && !mine && <p className="mb-1 px-1 text-[11.5px] font-semibold text-ink-2">{m.who}</p>}
                {m.text && (
                  <p className={cx("whitespace-pre-wrap break-words px-3.5 py-2 text-[14.5px] leading-relaxed",
                    mine ? "rounded-[20px] rounded-br-md bg-solid text-solid-ink" : "rounded-[20px] rounded-bl-md bg-bg-sunken text-ink")}>{m.text}</p>
                )}
                {m.imageUrl && <Img src={m.imageUrl} className="mt-1 max-h-48 rounded-2xl object-contain" />}
                <div className={cx("mt-0.5 flex items-center gap-2 px-1 opacity-0 transition-opacity focus-within:opacity-100 group-hover:opacity-100", mine && "flex-row-reverse")}>
                  <span className="text-[11px] text-ink-3 tabular">{m.time}</span>
                  {leader && (
                    <button type="button" onClick={() => onPin(m)} className="inline-flex items-center gap-1 text-[11px] text-ink-3 hover:text-ink">
                      <PushPin size={11} />{m.pinned ? "Unpin" : "Pin"}
                    </button>
                  )}
                  {(mine || leader) && (
                    <button type="button" onClick={() => onDelete(m)} aria-label="Delete message" className="text-ink-3 hover:text-danger"><Trash size={12} /></button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
      {stickersOpen && (
        <div className="border-t border-line px-4 py-3">
          <div className="mb-2 flex items-center justify-between">
            <p className="text-[12px] font-semibold text-ink-2">Stickers</p>
            <label className="inline-flex cursor-pointer items-center gap-1.5 text-[12px] font-semibold text-ink">
              <Camera size={14} />{uploading ? "Adding…" : "Add one"}
              <input type="file" accept="image/*,.heic,.heif" className="hidden" disabled={uploading} onChange={(e) => addSticker(e.target.files?.[0])} />
            </label>
          </div>
          {stickers === null ? <p className="py-3 text-center text-[12px] text-ink-3">Loading…</p>
            : stickers.length === 0 ? <p className="py-3 text-center text-[12px] text-ink-3">No stickers yet. Add the first one.</p>
              : (
                <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
                  {stickers.map((s) => (
                    <button key={s.id} type="button" onClick={() => sendSticker(s)} className="h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-bg-sunken">
                      <Img src={s.url} className="h-full w-full object-contain" />
                    </button>
                  ))}
                </div>
              )}
        </div>
      )}
      <div className="flex items-center gap-2 border-t border-line p-3">
        <button type="button" onClick={openStickers} aria-label="Stickers" aria-pressed={stickersOpen}
          className={cx("grid h-10 w-10 shrink-0 place-items-center rounded-full transition-colors", stickersOpen ? "bg-bg-sunken text-ink" : "text-ink-2 hover:bg-bg-sunken")}>
          <Smiley size={20} />
        </button>
        <input value={draft} onChange={(e) => setDraft(e.target.value)} maxLength={1000}
          onKeyDown={(e) => { if (e.key === "Enter") send(); }} placeholder={`Message ${c.name}`}
          className="h-10 min-w-0 flex-1 rounded-full bg-bg-sunken px-4 text-[14px] text-ink outline-none placeholder:text-ink-3 focus:shadow-[0_0_0_2px_rgb(var(--ink))]" />
        <button type="button" onClick={send} disabled={!draft.trim()} aria-label="Send"
          className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-solid text-solid-ink transition-colors hover:bg-solid-press disabled:opacity-40">
          <PaperPlaneRight size={17} weight="fill" />
        </button>
      </div>
    </div>
  );
}
