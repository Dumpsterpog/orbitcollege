import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft, CalendarBlank, Check, Clock, Flag, GearSix, LockSimple, MapPin, Plus, SealCheck, UserPlus,
} from "@phosphor-icons/react";
import * as db from "../../lib/db.js";
import { classifyPost } from "../../lib/moderation.js";
import { Avatar, cx } from "../ui/Primitives.jsx";
import { Screen } from "../ui/Layout.jsx";
import { useImageSrc } from "../ui/Img.jsx";
import { ClubMark } from "../orbit/ClubCard.jsx";
import { pairFor } from "../orbit/EventArt.jsx";
import { compact } from "../orbit/format.js";
import { CommunityPosts } from "./CommunityPosts.jsx";
import { CommunityChat } from "./CommunityChat.jsx";
import { CommunityMembers } from "./CommunityMembers.jsx";
import { CommunityAside, growthSteps } from "./CommunityAside.jsx";
import { InviteSheet } from "./InviteSheet.jsx";
import { ManageSheet } from "./ManageSheet.jsx";
import { JoinRequests } from "./JoinRequests.jsx";
import { hasShared, inviteLink } from "./invite.js";
import { roleOf, SolidButton } from "./Sheet.jsx";

// One community's page (redrawn 9 Dec 2026 in the look of Home and the
// directory): its cover photo with the name across it, then posts, chat,
// members and, on a phone, about; on a computer the side column carries the
// invite card, the leaders' checklist, about and the rules.

function Cover({ c }) {
  const src = useImageSrc(c.cover || null);
  const p = pairFor(c.id || c.name);
  return (
    <div className="absolute inset-0" style={{ background: p.bg }}>
      {src ? <img src={src} alt="" className="h-full w-full object-cover animate-fade-scale" /> : (
        <svg className="absolute -right-10 -top-24 h-[420px] w-[420px] sm:right-6" viewBox="0 0 200 200" aria-hidden="true">
          <ellipse cx="100" cy="100" rx="92" ry="36" fill="none" stroke={p.ring} strokeWidth="2" transform="rotate(-24 100 100)" />
          <circle cx="100" cy="100" r="56" fill="none" stroke={p.ring} strokeWidth="2" />
        </svg>
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/5" />
    </div>
  );
}

function GlassButton({ children, className, ...rest }) {
  return (
    <button type="button" {...rest}
      className={cx("inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-full bg-white/15 px-4 text-[14px] font-semibold text-white backdrop-blur-md transition-colors hover:bg-white/25", className)}>
      {children}
    </button>
  );
}

// Join, or for a private community ask to join (and, once asked, take it back).
function JoinHero({ joined, requested, isPrivate, onClick }) {
  const soft = joined || requested;
  const label = joined ? "Joined" : requested ? "Requested" : isPrivate ? "Ask to join" : "Join";
  const Icon = joined ? Check : requested ? Clock : isPrivate ? LockSimple : Plus;
  return (
    <button type="button" onClick={onClick} aria-pressed={joined || requested}
      title={requested ? "Waiting for a leader to let you in. Tap to take the request back." : undefined}
      className={cx("inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-full px-5 text-[14px] font-bold transition-colors",
        soft ? "bg-white/20 text-white backdrop-blur-md hover:bg-white/30" : "bg-white text-[#111113] hover:bg-white/90")}>
      <Icon size={16} weight="bold" />{label}
    </button>
  );
}

const TABS = [
  { key: "posts", label: "Posts" },
  { key: "chat", label: "Chat" },
  { key: "members", label: "Members" },
  { key: "about", label: "About", phoneOnly: true },
];

function EventCard({ event, passState, onRegister }) {
  const label = { none: "Register", unpaid: "Finish payment", checking: "See registration", ready: "View your pass" }[passState];
  const note = {
    none: "Announcements are for people going. Register first.",
    unpaid: "You have not finished paying. Your place is not held until you do.",
    checking: "Payment recorded. The organisers are checking it; your QR pass appears once it is confirmed.",
    ready: "You're in. Your QR pass is on your profile and your registration page.",
  }[passState];
  return (
    <section className="rounded-[22px] bg-bg-raised p-5 shadow-[0_0_0_1px_rgb(var(--line))]">
      <p className={cx("text-[11.5px] font-bold uppercase tracking-[0.12em]", passState === "ready" ? "text-success" : "text-accent")}>
        {passState === "ready" ? "Your place is confirmed" : passState === "none" ? "Registration open" : "Almost there"}
      </p>
      <h2 className="mt-1 font-display text-[24px] font-bold leading-tight text-ink">{event.title}</h2>
      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[13.5px] text-ink-2">
        {event.when && <span className="inline-flex items-center gap-1.5"><CalendarBlank size={15} />{event.when}</span>}
        {event.where && <span className="inline-flex items-center gap-1.5"><MapPin size={15} />{event.where}</span>}
      </div>
      <p className="mt-3 max-w-prose text-[13px] leading-relaxed text-ink-2">{note}</p>
      <SolidButton onClick={onRegister} className="mt-4">{label}</SolidButton>
    </section>
  );
}

export function CommunityView({
  c, joined, requested = false, onJoinToggle, onClose, onReport, verified, onBlocked, onUpdate, onDelete, interests = [],
  authUserId, myName, event = null, registered = false, pass = null, onRegisterEvent,
}) {
  const [tab, setTab] = useState("posts");
  const [posts, setPosts] = useState([]);
  const [messages, setMessages] = useState([]);
  const [members, setMembers] = useState([]);
  const [sparkIds, setSparkIds] = useState([]);
  const [posting, setPosting] = useState(false);
  const [note, setNote] = useState("");
  const [inviteOpen, setInviteOpen] = useState(false);
  const [manageOpen, setManageOpen] = useState(false);
  const [shared, setShared] = useState(() => hasShared(c.id));
  const [joinRequests, setJoinRequests] = useState([]);
  const composerRef = useRef(null);
  const isPrivate = c.privacy === "private";

  useEffect(() => {
    const stopPosts = db.watchCommunityPosts(c.id, setPosts);
    const stopMessages = joined ? db.watchMessages(c.id, setMessages) : (setMessages([]), () => {});
    let cancelled = false;
    db.fetchMembers(c.id).then((m) => { if (!cancelled) setMembers(m); }).catch(() => {});
    if (authUserId) db.fetchMySparks(authUserId).then((ids) => { if (!cancelled) setSparkIds(ids); }).catch(() => {});
    return () => { cancelled = true; stopPosts(); stopMessages(); };
  }, [joined, c.id, authUserId]);

  const say = (text, ms = 2200) => { setNote(text); setTimeout(() => setNote(""), ms); };

  const owner = !!authUserId && c.creatorId === authUserId;
  const myRow = members.find((m) => m.userId === authUserId);
  const leader = owner || myRow?.dbRole === "admin";
  const canPost = !c.postsAdminOnly || leader;
  // A private community's posts are for its members (and its leaders).
  const closed = isPrivate && !joined && !leader;

  // Leaders see who is asking to join. Read only by them; the rules refuse
  // anyone else.
  useEffect(() => (leader ? db.watchJoinRequests(c.id, setJoinRequests) : (setJoinRequests([]), undefined)), [leader, c.id]);
  const approveRequest = async (r) => {
    try {
      await db.approveJoinRequest(c.id, r);
      setMembers((ms) => [...ms, { userId: r.userId, name: r.name, interests: [], joinedAt: new Date(), dbRole: "member", invitedBy: r.invitedBy }]);
      say(`${r.name} is in`);
    } catch (err) { console.error("[orbit] approve join failed", err); say("That did not work. Try again."); }
  };
  const declineRequest = async (r) => {
    try { await db.declineJoinRequest(c.id, r.userId); } catch { say("That did not work. Try again."); }
  };
  const total = Math.max(members.length, c.members || 0);
  const leaders = members.filter((m) => roleOf(m, c) !== "Member");
  const roleFor = (uid) => (uid === c.creatorId ? "Owner" : members.find((m) => m.userId === uid)?.dbRole === "admin" ? "Admin" : "Member");
  const brought = members.filter((m) => m.invitedBy && m.invitedBy === authUserId).length;
  const invitedCount = members.filter((m) => m.invitedBy).length;
  const weekAgo = Date.now() - 7 * 24 * 3600e3;
  const joinedThisWeek = members.filter((m) => (m.joinedAt?.getTime() || 0) > weekAgo).length;
  const faces = useMemo(() => [...members].sort((a, b) => (b.joinedAt?.getTime() || 0) - (a.joinedAt?.getTime() || 0)).slice(0, 4), [members]);
  const match = useMemo(() => members
    .filter((m) => m.userId !== authUserId)
    .map((m) => ({ ...m, overlap: (m.interests || []).filter((s) => interests.includes(s)) }))
    .filter((m) => m.overlap.length), [members, interests, authUserId]);
  const steps = growthSteps({ c, posts, total, shared, invitedCount });
  const live = c.lastActive <= 10;

  const passState = !event ? "none"
    : pass?.status === "verified" && pass?.passCode ? "ready"
      : pass?.status === "payment_claimed" || (!pass && registered) ? "checking"
        : pass ? "unpaid" : "none";

  const toggleJoin = () => { if (!verified) { onBlocked(); return; } onJoinToggle(c.id); };
  const openInvite = () => setInviteOpen(true);

  const post = async ({ text, file, announcement }) => {
    if (!authUserId) { onBlocked(); return false; }
    const verdict = classifyPost(text);
    if (verdict.action === "block") { say(verdict.reason, 3200); return false; }
    setPosting(true);
    let imageUrl = null;
    try {
      if (file) { try { ({ url: imageUrl } = await db.uploadImage("community-media", file, authUserId)); } catch { imageUrl = null; } }
      if (verdict.action === "review") {
        await db.submitForReview({ communityId: c.id, authorId: authUserId, authorName: myName, text, imageUrl, labels: verdict.labels, matched: verdict.matched });
        say(verdict.reason, 3200);
      } else {
        await db.createPost({ communityId: c.id, authorId: authUserId, authorName: myName, text, imageUrl, announcement });
        if (announcement) say("Announced to everyone in " + c.name);
      }
      return true;
    } catch (err) {
      console.error("[orbit] community post failed", err);
      say("That did not post. Try again.");
      return false;
    } finally { setPosting(false); }
  };

  const toggleSpark = async (id) => {
    if (!authUserId) { onBlocked(); return; }
    const had = sparkIds.includes(id);
    setSparkIds((ids) => (had ? ids.filter((x) => x !== id) : [...ids, id]));
    setPosts((ps) => ps.map((p) => (p.id === id ? { ...p, sparks: p.sparks + (had ? -1 : 1) } : p)));
    try { await db.toggleSpark(c.id, id, authUserId); } catch {
      setSparkIds((ids) => (had ? [...ids, id] : ids.filter((x) => x !== id)));
      setPosts((ps) => ps.map((p) => (p.id === id ? { ...p, sparks: p.sparks + (had ? 1 : -1) } : p)));
    }
  };
  const sharePost = async () => {
    try { await navigator.clipboard.writeText(inviteLink(c.id, authUserId)); say("Link copied"); } catch { say("Could not copy the link"); }
  };
  const togglePin = async (p) => {
    const current = posts.find((x) => x.pinned);
    try {
      if (current && current.id !== p.id) await db.setPostPinned(c.id, current.id, false);
      await db.setPostPinned(c.id, p.id, !p.pinned);
      setPosts((ps) => ps.map((x) => (x.id === p.id ? { ...x, pinned: !p.pinned } : current && x.id === current.id ? { ...x, pinned: false } : x)));
    } catch { say("That did not change. Try again."); }
  };
  const deletePost = async (p) => {
    setPosts((ps) => ps.filter((x) => x.id !== p.id));
    try { await db.deletePost(c.id, p.id); } catch { setPosts((ps) => [p, ...ps]); say("That did not delete. Try again."); }
  };
  const togglePinMessage = async (m) => {
    const current = messages.find((x) => x.pinned);
    try {
      if (current && current.id !== m.id) await db.setMessagePinned(c.id, current.id, false);
      await db.setMessagePinned(c.id, m.id, !m.pinned);
    } catch { say("That did not change. Try again."); }
  };
  const deleteMessage = async (m) => {
    setMessages((ms) => ms.filter((x) => x.id !== m.id));
    try { await db.deleteMessage(c.id, m.id); } catch { setMessages((ms) => [...ms, m]); }
  };
  const toggleAdmin = async (m) => {
    const next = m.dbRole === "admin" ? "member" : "admin";
    setMembers((ms) => ms.map((x) => (x.userId === m.userId ? { ...x, dbRole: next } : x)));
    try { await db.setMemberRole(c.id, m.userId, next); say(next === "admin" ? `${m.name} is now an admin` : `${m.name} is no longer an admin`); }
    catch { setMembers((ms) => ms.map((x) => (x.userId === m.userId ? { ...x, dbRole: m.dbRole } : x))); say("That did not change. Try again."); }
  };
  const removeMember = async (m) => {
    setMembers((ms) => ms.filter((x) => x.userId !== m.userId));
    try { await db.leaveCommunity(c.id, m.userId); } catch { setMembers((ms) => [...ms, m]); say("That did not work. Try again."); }
  };
  const onStep = (action) => {
    if (action === "manage") setManageOpen(true);
    else if (action === "invite") openInvite();
    else { setTab("posts"); setTimeout(() => composerRef.current?.focus(), 60); }
  };

  const kind = c.official ? "Official club" : "Student community";
  const tabs = event ? [{ key: "posts", label: "Announcements" }] : TABS;

  return (
    <Screen>
      <div className="mx-auto w-full max-w-[1240px] px-4 pb-20 pt-3 sm:px-8 lg:px-10 lg:pt-6">
        <div className="mb-3 flex items-center gap-2">
          <button type="button" onClick={onClose} aria-label="Back"
            className="grid h-10 w-10 place-items-center rounded-full bg-bg-raised text-ink shadow-[0_0_0_1px_rgb(var(--line))] transition-colors hover:bg-bg-sunken">
            <ArrowLeft size={18} weight="bold" />
          </button>
          <span className="min-w-0 flex-1 truncate text-[13px] font-semibold text-ink-2">{c.official ? "Clubs" : "Communities"} · {c.category}</span>
          {leader ? (
            <button type="button" onClick={() => setManageOpen(true)}
              className="inline-flex h-10 items-center gap-2 rounded-full bg-bg-raised px-4 text-[13.5px] font-semibold text-ink shadow-[0_0_0_1px_rgb(var(--line))] transition-colors hover:bg-bg-sunken">
              <GearSix size={17} />Manage
            </button>
          ) : (
            <button type="button" onClick={onReport}
              className="inline-flex h-10 items-center gap-2 rounded-full px-3 text-[13px] font-semibold text-ink-2 transition-colors hover:bg-bg-raised hover:text-ink">
              <Flag size={16} />Report
            </button>
          )}
        </div>

        <header className="relative min-h-[300px] overflow-hidden rounded-[28px] sm:min-h-[380px]">
          <Cover c={c} />
          <div className="absolute inset-x-5 bottom-5 flex flex-col gap-5 sm:inset-x-8 sm:bottom-7 lg:flex-row lg:items-end lg:justify-between">
            <div className="flex min-w-0 items-end gap-4">
              <ClubMark club={c} size={84} className="hidden rounded-[24px] ring-4 ring-white/15 sm:grid" />
              <div className="min-w-0">
                <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11.5px] font-bold uppercase tracking-[0.14em] text-white/75">
                  <span>{kind}</span>
                  {isPrivate && <span className="inline-flex items-center gap-1"><LockSimple size={12} weight="bold" />Private</span>}
                  {live && <span className="inline-flex items-center gap-1.5 normal-case tracking-normal text-white"><span className="h-2 w-2 rounded-full bg-accent animate-blink" />Active now</span>}
                </p>
                <h1 className="mt-1.5 flex items-center gap-2.5 font-display text-[38px] font-bold leading-[0.95] tracking-[-0.035em] text-white sm:text-[56px]">
                  <span className="min-w-0 break-words">{c.name}</span>
                  {c.official && <SealCheck size={34} weight="fill" className="shrink-0 text-[#FF8A66]" aria-label="Official club" />}
                </h1>
                <p className="mt-2 text-[14px] text-white/80">
                  {compact(total)} {total === 1 ? "member" : "members"}
                  {joinedThisWeek > 0 && <> · {joinedThisWeek} joined this week</>}
                  {c.createdAt && <span className="hidden sm:inline"> · since {c.createdAt.toLocaleDateString(undefined, { month: "short", year: "numeric" })}</span>}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {event ? (
                <button type="button" onClick={() => onRegisterEvent?.(event)}
                  className="inline-flex h-11 items-center rounded-full bg-white px-5 text-[14px] font-bold text-[#111113] hover:bg-white/90">
                  {passState === "ready" ? "Your pass" : passState === "none" ? "Register" : "Registration"}
                </button>
              ) : <JoinHero joined={joined} requested={requested} isPrivate={isPrivate} onClick={toggleJoin} />}
              <GlassButton onClick={openInvite}><UserPlus size={17} weight="bold" />Invite</GlassButton>
            </div>
          </div>
        </header>

        {(c.desc || faces.length > 0) && !event && (
          <div className="mt-5 flex flex-col gap-4 lg:flex-row lg:items-center">
            {c.desc && c.desc !== "No description yet." && (
              <p className="min-w-0 max-w-[68ch] flex-1 text-[15px] leading-relaxed text-ink-2 line-clamp-2">{c.desc}</p>
            )}
            {faces.length > 0 && (
              <button type="button" onClick={() => setTab("members")} className="flex shrink-0 items-center gap-2.5 text-left">
                <span className="flex -space-x-2">
                  {faces.map((m) => <span key={m.userId} className="rounded-full ring-2 ring-bg"><Avatar name={m.name} size={30} /></span>)}
                </span>
                <span className="text-[13px] text-ink-2">
                  {match.length > 0
                    ? <><span className="font-semibold text-ink">{match[0].name}</span> {match.length > 1 ? `and ${match.length - 1} more share` : "shares"} your interests</>
                    : <>Newest: <span className="font-semibold text-ink">{faces[0].name}</span></>}
                </span>
              </button>
            )}
          </div>
        )}

        <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className="min-w-0">
            <div className="no-scrollbar mb-5 flex w-fit max-w-full overflow-x-auto rounded-full bg-bg-sunken p-1" role="tablist" aria-label={`${c.name} sections`}>
              {tabs.map((t) => (
                <button key={t.key} type="button" role="tab" aria-selected={tab === t.key} onClick={() => setTab(t.key)}
                  className={cx("h-10 whitespace-nowrap rounded-full px-4 text-[13.5px] font-semibold transition-[background-color,color] duration-200",
                    t.phoneOnly && "lg:hidden",
                    tab === t.key ? "bg-bg-raised text-ink shadow-[0_1px_3px_rgb(0_0_0/0.08)]" : "text-ink-2 hover:text-ink")}>
                  {t.label}
                  {t.key === "members" && <span className="ml-1.5 text-[12px] opacity-60 tabular">{compact(total)}</span>}
                  {t.key === "members" && leader && joinRequests.length > 0 && (
                    <span className="ml-1.5 inline-grid h-5 min-w-5 place-items-center rounded-full bg-accent px-1.5 text-[11px] font-bold text-white tabular"
                      aria-label={`${joinRequests.length} asking to join`}>{joinRequests.length}</span>
                  )}
                </button>
              ))}
            </div>

            {event && <div className="mb-5"><EventCard event={event} passState={passState} onRegister={() => onRegisterEvent?.(event)} /></div>}

            {tab === "posts" && (
              <CommunityPosts c={c} event={event} posts={closed ? [] : posts} closed={closed} requested={requested} joined={joined} canPost={canPost} leader={leader} roleFor={roleFor}
                sparkIds={sparkIds} onSpark={toggleSpark} onShare={sharePost} onPin={togglePin} onDelete={deletePost}
                onPost={post} posting={posting} authUserId={authUserId} myName={myName} onBlocked={onBlocked} onJoin={toggleJoin} composerRef={composerRef} />
            )}
            {tab === "chat" && (
              <CommunityChat c={c} event={event} joined={joined} requested={requested} messages={messages} authUserId={authUserId} myName={myName}
                leader={leader} onPin={togglePinMessage} onDelete={deleteMessage} onJoin={toggleJoin} />
            )}
            {tab === "members" && leader && (isPrivate || joinRequests.length > 0) && (
              <div className="mb-4"><JoinRequests c={c} requests={joinRequests} onApprove={approveRequest} onDecline={declineRequest} /></div>
            )}
            {tab === "members" && (
              <CommunityMembers c={c} members={members} total={total} owner={owner} authUserId={authUserId} interests={interests}
                onToggleAdmin={toggleAdmin} onRemove={removeMember} onInvite={openInvite} />
            )}
            {tab === "about" && (
              <div className="space-y-4 lg:hidden">
                <CommunityAside c={c} joined={joined} leader={leader} steps={steps} onStep={onStep} brought={brought}
                  onInvite={openInvite} total={total} posts={posts} joinedThisWeek={joinedThisWeek} leaders={leaders} />
              </div>
            )}
          </div>

          <aside className="hidden lg:block">
            <div className="sticky top-6">
              <CommunityAside c={c} joined={joined} leader={leader} steps={steps} onStep={onStep} brought={brought}
                onInvite={openInvite} total={total} posts={posts} joinedThisWeek={joinedThisWeek} leaders={leaders} />
            </div>
          </aside>
        </div>
      </div>

      {inviteOpen && (
        <InviteSheet c={{ ...c, members: total }} uid={authUserId} onClose={() => setInviteOpen(false)}
          onDone={(how) => { setShared(true); if (how === "poster") say("Poster saved"); }} />
      )}
      {manageOpen && (
        <ManageSheet c={c} uid={authUserId} owner={owner} onClose={() => setManageOpen(false)}
          onSave={(updates) => onUpdate(c.id, updates)} onDelete={() => onDelete(c.id)} />
      )}
      {note && (
        <div className="pointer-events-none fixed inset-x-0 bottom-24 z-[90] flex justify-center px-4 lg:bottom-8">
          <div className="rounded-full bg-solid px-4 py-2.5 text-[14px] font-medium text-solid-ink shadow-pop animate-rise">{note}</div>
        </div>
      )}
    </Screen>
  );
}

