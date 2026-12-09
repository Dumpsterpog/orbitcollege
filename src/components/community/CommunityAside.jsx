import { ArrowRight, Check, Crown, QrCode, UserPlus } from "@phosphor-icons/react";
import { Avatar, cx } from "../ui/Primitives.jsx";
import { compact } from "../orbit/format.js";
import { Panel, SolidButton, roleOf } from "./Sheet.jsx";

// The leaders' list of first things to do, worked out from the community
// itself: each step ticks itself off when it is done, and the card goes away
// when they all are.
export function growthSteps({ c, posts, total, shared, invitedCount }) {
  return [
    { key: "cover", label: "Add a cover photo", hint: "The first thing people see", done: !!c.cover, action: "manage" },
    { key: "avatar", label: "Add a profile photo", hint: "Shown next to every post", done: !!c.avatarUrl, action: "manage" },
    { key: "rules", label: "Write a few rules", hint: "Say what belongs here", done: (c.rules || []).length > 0, action: "manage" },
    { key: "welcome", label: "Post a welcome announcement", hint: "Tell people what is coming up", done: posts.some((p) => p.announcement), action: "post" },
    { key: "share", label: "Share the invite link or poster", hint: "WhatsApp groups and notice boards", done: shared || invitedCount > 0, action: "invite" },
    { key: "members", label: "Reach 25 members", hint: `${Math.min(total, 25)} of 25 so far`, done: total >= 25, action: "invite" },
  ];
}

function GrowthCard({ steps, onStep }) {
  const done = steps.filter((s) => s.done).length;
  if (done === steps.length) return null;
  return (
    <Panel title={`Grow it: ${done} of ${steps.length} done`}>
      <div className="mb-3 h-1.5 overflow-hidden rounded-full bg-bg-sunken">
        <div className="h-full rounded-full bg-accent transition-[width] duration-500" style={{ width: `${(done / steps.length) * 100}%` }} />
      </div>
      <ul className="-mx-2">
        {steps.map((s) => (
          <li key={s.key}>
            <button type="button" disabled={s.done} onClick={() => onStep(s.action)}
              className="group flex w-full items-center gap-3 rounded-2xl px-2 py-2 text-left transition-colors enabled:hover:bg-bg-sunken">
              <span className={cx("grid h-6 w-6 shrink-0 place-items-center rounded-full",
                s.done ? "bg-solid text-solid-ink" : "shadow-[inset_0_0_0_1.5px_rgb(var(--line-strong))]")}>
                {s.done && <Check size={13} weight="bold" />}
              </span>
              <span className="min-w-0 flex-1">
                <span className={cx("block text-[13.5px] font-semibold", s.done ? "text-ink-3 line-through" : "text-ink")}>{s.label}</span>
                {!s.done && <span className="block text-[12px] text-ink-2">{s.hint}</span>}
              </span>
              {!s.done && <ArrowRight size={15} className="shrink-0 text-ink-3 transition-colors group-hover:text-ink" />}
            </button>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

function InviteCard({ c, joined, brought, onInvite }) {
  return (
    <Panel>
      <div className="flex items-start gap-3">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-accent-wash text-accent"><UserPlus size={22} weight="bold" /></span>
        <div className="min-w-0">
          <h3 className="font-display text-[18px] font-bold leading-tight text-ink">Bring your people</h3>
          <p className="mt-1 text-[13px] leading-relaxed text-ink-2">
            {joined
              ? brought > 0 ? `You've brought ${brought} ${brought === 1 ? "person" : "people"} into ${c.name}.` : "Your own link, a QR code and a poster for the notice board."
              : "Know someone who'd fit? Send them the link."}
          </p>
        </div>
      </div>
      <div className="mt-4 flex gap-2">
        <SolidButton onClick={onInvite} className="h-10 flex-1 px-4 text-[13.5px]"><UserPlus size={16} weight="bold" />Invite</SolidButton>
        <button type="button" onClick={onInvite} aria-label="QR code and poster"
          className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-bg-sunken text-ink transition-colors hover:bg-line">
          <QrCode size={18} weight="bold" />
        </button>
      </div>
    </Panel>
  );
}

function Stat({ label, value }) {
  return (
    <div className="rounded-2xl bg-bg-sunken px-3.5 py-3">
      <p className="text-[11.5px] font-semibold text-ink-3">{label}</p>
      <p className="mt-0.5 font-display text-[20px] font-bold leading-tight text-ink tabular">{value}</p>
    </div>
  );
}

export function AboutCard({ c, total, posts, joinedThisWeek, leaders }) {
  return (
    <Panel title="About">
      <p className="whitespace-pre-line text-[14px] leading-relaxed text-ink-2">{c.desc || "No description yet."}</p>
      <div className="mt-4 grid grid-cols-2 gap-2">
        <Stat label="Members" value={compact(total)} />
        <Stat label="Joined this week" value={joinedThisWeek} />
        <Stat label="Posts" value={compact(posts.length)} />
        <Stat label="Since" value={c.createdAt ? c.createdAt.toLocaleDateString(undefined, { month: "short", year: "numeric" }) : "Recently"} />
      </div>
      {leaders.length > 0 && (
        <div className="mt-4 border-t border-line pt-4">
          <p className="mb-2 text-[12px] font-semibold text-ink-3">Run by</p>
          <div className="space-y-2">
            {leaders.slice(0, 4).map((m) => (
              <div key={m.userId} className="flex items-center gap-2.5">
                <Avatar name={m.name} size={28} />
                <span className="min-w-0 flex-1 truncate text-[13.5px] font-semibold text-ink">{m.name}</span>
                {roleOf(m, c) === "Owner" && <Crown size={14} weight="fill" className="text-ink-2" />}
              </div>
            ))}
          </div>
        </div>
      )}
    </Panel>
  );
}

export function RulesCard({ rules }) {
  if (!rules?.length) return null;
  return (
    <Panel title="Rules">
      <ol className="space-y-3">
        {rules.map((r, i) => (
          <li key={i} className="flex gap-3">
            <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-bg-sunken text-[12px] font-bold text-ink-2 tabular">{i + 1}</span>
            <div className="min-w-0">
              <p className="text-[14px] font-semibold text-ink">{r.title}</p>
              {r.body && <p className="mt-0.5 text-[13px] leading-relaxed text-ink-2">{r.body}</p>}
            </div>
          </li>
        ))}
      </ol>
    </Panel>
  );
}

export function CommunityAside({ c, joined, leader, steps, onStep, brought, onInvite, total, posts, joinedThisWeek, leaders }) {
  return (
    <div className="space-y-4">
      {leader && <GrowthCard steps={steps} onStep={onStep} />}
      <InviteCard c={c} joined={joined} brought={brought} onInvite={onInvite} />
      <AboutCard c={c} total={total} posts={posts} joinedThisWeek={joinedThisWeek} leaders={leaders} />
      <RulesCard rules={c.rules} />
    </div>
  );
}
