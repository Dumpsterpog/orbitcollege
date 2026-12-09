import { useMemo, useState } from "react";
import { Crown, DotsThree, MagnifyingGlass, ShieldCheck, UserMinus, UserPlus } from "@phosphor-icons/react";
import { Avatar, cx } from "../ui/Primitives.jsx";
import { Pill, roleOf } from "./Sheet.jsx";

function MemberRow({ m, c, owner, me, overlap, onToggleAdmin, onRemove }) {
  const [open, setOpen] = useState(false);
  const role = roleOf(m, c);
  const canManage = owner && role !== "Owner";
  return (
    <div className="flex items-center gap-3 rounded-2xl px-2 py-2 transition-colors hover:bg-bg-sunken/60">
      <Avatar name={m.name} size={40} />
      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-1.5 truncate text-[14.5px] font-semibold text-ink">
          <span className="truncate">{m.name}</span>
          {m.userId === me && <span className="text-[12px] font-medium text-ink-3">(you)</span>}
        </p>
        <p className="truncate text-[12.5px] text-ink-2">
          {overlap.length > 0 ? `Also into ${overlap.join(", ")}` : m.joinedAt ? `Joined ${m.joinedAt.toLocaleDateString(undefined, { day: "numeric", month: "short" })}` : "Member"}
        </p>
      </div>
      {role !== "Member" && <Pill tone={role === "Owner" ? "ink" : "default"}>{role === "Owner" ? <Crown size={12} weight="fill" /> : <ShieldCheck size={12} weight="fill" />}{role}</Pill>}
      {canManage && (
        <div className="relative shrink-0">
          <button type="button" onClick={() => setOpen((v) => !v)} aria-label={`Manage ${m.name}`} aria-expanded={open}
            className="grid h-9 w-9 place-items-center rounded-full text-ink-3 transition-colors hover:bg-bg-sunken hover:text-ink">
            <DotsThree size={20} weight="bold" />
          </button>
          {open && (
            <>
              <button type="button" aria-hidden="true" tabIndex={-1} className="fixed inset-0 z-10 cursor-default" onClick={() => setOpen(false)} />
              <div role="menu" className="absolute right-0 top-10 z-20 w-52 rounded-2xl bg-bg-raised p-1.5 shadow-pop animate-pop">
                <button type="button" role="menuitem" onClick={() => { setOpen(false); onToggleAdmin(m); }}
                  className="flex h-10 w-full items-center gap-2.5 rounded-xl px-3 text-left text-[13.5px] font-medium text-ink hover:bg-bg-sunken">
                  <ShieldCheck size={17} />{role === "Admin" ? "Remove as admin" : "Make an admin"}
                </button>
                <button type="button" role="menuitem" onClick={() => { setOpen(false); onRemove(m); }}
                  className="flex h-10 w-full items-center gap-2.5 rounded-xl px-3 text-left text-[13.5px] font-medium text-danger hover:bg-danger-wash">
                  <UserMinus size={17} />Remove from {c.official ? "the club" : "the community"}
                </button>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}

export function CommunityMembers({ c, members, total, owner, authUserId, interests = [], onToggleAdmin, onRemove, onInvite }) {
  const [q, setQ] = useState("");

  const leaders = members.filter((m) => roleOf(m, c) !== "Member")
    .sort((a, b) => (roleOf(a, c) === "Owner" ? -1 : roleOf(b, c) === "Owner" ? 1 : 0));

  // Who brought the most people in through their invite link.
  const inviters = useMemo(() => {
    const counts = new Map();
    members.forEach((m) => { if (m.invitedBy) counts.set(m.invitedBy, (counts.get(m.invitedBy) || 0) + 1); });
    return [...counts.entries()]
      .map(([uid, n]) => ({ member: members.find((m) => m.userId === uid), n }))
      .filter((x) => x.member)
      .sort((a, b) => b.n - a.n)
      .slice(0, 5);
  }, [members]);

  const needle = q.trim().toLowerCase();
  const list = members
    .filter((m) => !needle || m.name.toLowerCase().includes(needle))
    .sort((a, b) => (b.joinedAt?.getTime() || 0) - (a.joinedAt?.getTime() || 0));
  const overlapOf = (m) => (m.userId === authUserId ? [] : (m.interests || []).filter((s) => interests.includes(s)));

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <label className="flex h-11 flex-1 items-center gap-2.5 rounded-full bg-bg-raised px-4 shadow-[0_0_0_1px_rgb(var(--line))] focus-within:shadow-[0_0_0_2px_rgb(var(--ink))]">
          <MagnifyingGlass size={17} weight="bold" className="shrink-0 text-ink-2" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={`Search ${total.toLocaleString()} members`} aria-label="Search members"
            className="h-full min-w-0 flex-1 bg-transparent text-[14px] text-ink outline-none placeholder:text-ink-3" />
        </label>
        <button type="button" onClick={onInvite}
          className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-full bg-solid px-5 text-[14px] font-bold text-solid-ink transition-colors hover:bg-solid-press">
          <UserPlus size={18} weight="bold" />Invite people
        </button>
      </div>

      {!needle && (leaders.length > 0 || inviters.length > 0) && (
        <div className="grid gap-4 sm:grid-cols-2">
          {leaders.length > 0 && (
            <section className="rounded-[22px] bg-bg-raised p-4 shadow-[0_0_0_1px_rgb(var(--line))]">
              <h3 className="mb-1 px-2 font-display text-[17px] font-bold text-ink">Leaders</h3>
              {leaders.map((m) => (
                <div key={m.userId} className="flex items-center gap-3 px-2 py-2">
                  <Avatar name={m.name} size={34} />
                  <span className="min-w-0 flex-1 truncate text-[14px] font-semibold text-ink">{m.name}</span>
                  <span className="text-[12px] font-semibold text-ink-3">{roleOf(m, c)}</span>
                </div>
              ))}
            </section>
          )}
          {inviters.length > 0 && (
            <section className="rounded-[22px] bg-bg-raised p-4 shadow-[0_0_0_1px_rgb(var(--line))]">
              <h3 className="mb-1 px-2 font-display text-[17px] font-bold text-ink">Brought the most people</h3>
              {inviters.map(({ member, n }, i) => (
                <div key={member.userId} className="flex items-center gap-3 px-2 py-2">
                  <span className={cx("w-5 text-center text-[13px] font-bold tabular", i === 0 ? "text-accent" : "text-ink-3")}>{i + 1}</span>
                  <Avatar name={member.name} size={34} />
                  <span className="min-w-0 flex-1 truncate text-[14px] font-semibold text-ink">{member.name}</span>
                  <span className="text-[12.5px] text-ink-2 tabular">{n} {n === 1 ? "person" : "people"}</span>
                </div>
              ))}
            </section>
          )}
        </div>
      )}

      <section className="rounded-[22px] bg-bg-raised p-2 shadow-[0_0_0_1px_rgb(var(--line))] sm:p-3">
        {list.length === 0 ? (
          <p className="py-10 text-center text-[14px] text-ink-2">{needle ? `Nobody called "${q}" here.` : "No members to show yet."}</p>
        ) : list.map((m) => (
          <MemberRow key={m.userId} m={m} c={c} owner={owner} me={authUserId} overlap={overlapOf(m)} onToggleAdmin={onToggleAdmin} onRemove={onRemove} />
        ))}
      </section>
    </div>
  );
}
