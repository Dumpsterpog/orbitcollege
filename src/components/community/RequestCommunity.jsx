import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, CheckCircle, Clock, SealCheck, UsersThree, XCircle } from "@phosphor-icons/react";
import * as db from "../../lib/db.js";
import { checkFields } from "../../lib/moderation.js";
import { cx } from "../ui/Primitives.jsx";
import { Screen } from "../ui/Layout.jsx";
import { ClubCard } from "../orbit/ClubCard.jsx";
import { SolidButton, SoftButton } from "./Sheet.jsx";
import { AccessPicker, CategoryPicker, FIELD, FieldLabel, PhotoPicker, RulesEditor } from "./communityForm.jsx";

// Asking for a community (9 Dec 2026). Students cannot create one directly;
// they fill this in, it goes to community_requests, and an Orbit admin
// approves it in the admin tool, which creates it with them as its owner.

const KINDS = [
  { key: "community", title: "A student community", body: "A group around something you care about: a game, a sport, a city, a hobby.", Icon: UsersThree },
  { key: "club", title: "An official MUJ club", body: "A club the university recognises. It gets the official mark once we've checked.", Icon: SealCheck },
];
const MAX_PENDING = 2;

const STATUS = {
  pending: { label: "Waiting for review", Icon: Clock, tone: "text-ink-2" },
  approved: { label: "Live", Icon: CheckCircle, tone: "text-success" },
  declined: { label: "Not approved", Icon: XCircle, tone: "text-danger" },
};

function MyRequests({ requests, onOpen, onWithdraw }) {
  if (!requests.length) return null;
  return (
    <section className="rounded-[22px] bg-bg-raised p-5 shadow-[0_0_0_1px_rgb(var(--line))]">
      <h3 className="font-display text-[18px] font-bold text-ink">Your requests</h3>
      <ul className="mt-3 space-y-3">
        {requests.map((r) => {
          const s = STATUS[r.status] || STATUS.pending;
          return (
            <li key={r.id} className="rounded-2xl bg-bg-sunken p-3.5">
              <div className="flex items-start gap-3">
                <s.Icon size={20} weight="fill" className={cx("mt-0.5 shrink-0", s.tone)} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[14px] font-semibold text-ink">{r.name}</p>
                  <p className={cx("text-[12.5px]", s.tone)}>{s.label}{r.createdAt ? ` · sent ${r.createdAt.toLocaleDateString(undefined, { day: "numeric", month: "short" })}` : ""}</p>
                  {r.status === "declined" && r.reason && <p className="mt-1.5 text-[12.5px] leading-relaxed text-ink-2">{r.reason}</p>}
                </div>
                {r.status === "approved" && r.communityId && (
                  <button type="button" onClick={() => onOpen(r.communityId)} className="shrink-0 text-[13px] font-bold text-ink hover:underline">Open</button>
                )}
                {r.status === "pending" && (
                  <button type="button" onClick={() => onWithdraw(r)} className="shrink-0 text-[12.5px] font-semibold text-ink-2 hover:text-danger">Withdraw</button>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function Step({ n, title, hint, children }) {
  return (
    <section className="border-t border-line pt-7 first:border-0 first:pt-0">
      <div className="mb-4 flex items-baseline gap-3">
        <span className="font-display text-[15px] font-bold text-accent tabular">{String(n).padStart(2, "0")}</span>
        <div>
          <h2 className="font-display text-[22px] font-bold leading-tight tracking-[-0.015em] text-ink">{title}</h2>
          {hint && <p className="mt-1 text-[13.5px] leading-relaxed text-ink-2">{hint}</p>}
        </div>
      </div>
      {children}
    </section>
  );
}

export function RequestCommunity({ uid, verified, myName, onBlocked, onBack, onOpenCommunity, onSignIn }) {
  const [kind, setKind] = useState("community");
  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [desc, setDesc] = useState("");
  const [rules, setRules] = useState([]);
  const [privacy, setPrivacy] = useState("public");
  const [leadersOnly, setLeadersOnly] = useState(false);
  const [cover, setCover] = useState(null);
  const [avatar, setAvatar] = useState(null);
  const [contact, setContact] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(null);
  const [requests, setRequests] = useState([]);

  useEffect(() => db.watchMyCommunityRequests(uid, setRequests), [uid]);

  const pending = requests.filter((r) => r.status === "pending").length;
  const missing = [
    name.trim().length < 3 && "a name",
    !category && "a category",
    desc.trim().length < 20 && "a description of at least 20 letters",
    kind === "club" && contact.trim().length < 5 && "a way to reach the club",
  ].filter(Boolean);

  const submit = async () => {
    if (!uid) { onSignIn?.(); return; }
    if (!verified) { onBlocked(); return; }
    if (missing.length) { setError(`Add ${missing.join(", ")}.`); return; }
    if (pending >= MAX_PENDING) { setError(`You have ${pending} requests waiting already. We'll get to them soon.`); return; }
    const clean = checkFields([name, desc, ...rules.map((r) => `${r.title} ${r.body || ""}`)]);
    if (!clean.ok) { setError(clean.reason); return; }
    setBusy(true); setError("");
    try {
      const coverUrl = cover?.file ? (await db.uploadImage("community-media", cover.file, uid, "banner")).url : null;
      const avatarUrl = avatar?.file ? (await db.uploadImage("community-avatars", avatar.file, uid, "avatar")).url : null;
      const made = await db.submitCommunityRequest({
        requesterId: uid, requesterName: myName, name, kind, category, desc, rules, coverUrl, avatarUrl, contact, note,
        privacy, postsAdminOnly: leadersOnly,
      });
      setSent(made);
    } catch (err) {
      console.error("[orbit] community request failed", err);
      setError(err?.message?.includes("picture") ? err.message : "That did not send. Check your connection and try again.");
    } finally { setBusy(false); }
  };

  const preview = {
    id: name.trim() || "new", name: name.trim() || "Your community", category: category || "Pick a category",
    desc: desc.trim() || "What it's about shows here.", members: 1, official: kind === "club",
    cover: cover?.preview || null, avatarUrl: avatar?.preview || null,
  };

  if (sent) {
    return (
      <Screen>
        <div className="mx-auto w-full max-w-[640px] px-5 pb-20 pt-16 text-center">
          <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-accent-wash text-accent"><CheckCircle size={34} weight="fill" /></span>
          <h1 className="mt-5 font-display text-[40px] font-bold leading-[0.95] tracking-[-0.03em] text-ink">Request sent</h1>
          <p className="mx-auto mt-3 max-w-[44ch] text-[15px] leading-relaxed text-ink-2">
            The Orbit team will look at <span className="font-semibold text-ink">{sent.name}</span>, usually within two days.
            Once it's approved you'll run it, and it'll be waiting here and in Clubs.
          </p>
          <div className="mt-7 flex flex-col justify-center gap-2 sm:flex-row">
            <SolidButton onClick={onBack}>Back to clubs</SolidButton>
            <SoftButton onClick={() => { setSent(null); setName(""); setDesc(""); setRules([]); setCover(null); setAvatar(null); setContact(""); setNote(""); setPrivacy("public"); setLeadersOnly(false); }}>Request another</SoftButton>
          </div>
        </div>
      </Screen>
    );
  }

  return (
    <Screen>
      <div className="mx-auto w-full max-w-[1180px] px-5 pb-24 pt-3 sm:px-8 lg:px-10 lg:pt-6">
        <button type="button" onClick={onBack} aria-label="Back"
          className="grid h-10 w-10 place-items-center rounded-full bg-bg-raised text-ink shadow-[0_0_0_1px_rgb(var(--line))] transition-colors hover:bg-bg-sunken">
          <ArrowLeft size={18} weight="bold" />
        </button>
        <h1 className="mt-6 font-display text-[44px] font-bold leading-[0.92] tracking-[-0.04em] text-ink sm:text-[64px]">Start a community.</h1>
        <p className="mt-3 max-w-[56ch] text-[15px] leading-relaxed text-ink-2">
          Tell us about it. The Orbit team reads every request, usually within two days, and you'll run it once it's live.
        </p>

        <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className="min-w-0 space-y-7">
            <Step n={1} title="What is it?">
              <div className="grid gap-3 sm:grid-cols-2">
                {KINDS.map((k) => (
                  <button key={k.key} type="button" onClick={() => setKind(k.key)} aria-pressed={kind === k.key}
                    className={cx("rounded-[22px] p-5 text-left transition-shadow",
                      kind === k.key ? "bg-bg-raised shadow-[0_0_0_2px_rgb(var(--ink))]" : "bg-bg-raised shadow-[0_0_0_1px_rgb(var(--line))] hover:shadow-[0_0_0_1px_rgb(var(--line-strong))]")}>
                    <k.Icon size={26} weight={kind === k.key ? "fill" : "regular"} className={kind === k.key ? "text-accent" : "text-ink-2"} />
                    <p className="mt-3 text-[15px] font-bold text-ink">{k.title}</p>
                    <p className="mt-1 text-[13px] leading-relaxed text-ink-2">{k.body}</p>
                  </button>
                ))}
              </div>
            </Step>

            <Step n={2} title="Name it">
              <FieldLabel htmlFor="rq-name" hint="How students will search for it.">Name</FieldLabel>
              <input id="rq-name" value={name} onChange={(e) => setName(e.target.value)} maxLength={60}
                placeholder={kind === "club" ? "Robotics Society" : "Sunday Football"} className={`${FIELD} h-12`} />
              <div className="mt-5">
                <FieldLabel>Category</FieldLabel>
                <CategoryPicker value={category} onChange={setCategory} />
              </div>
            </Step>

            <Step n={3} title="Make it look like yours" hint="Photos are optional, but a page with a cover gets joined far more.">
              <PhotoPicker seed={name || "new"} name={name} cover={cover} avatar={avatar} onCover={setCover} onAvatar={setAvatar} />
              <div className="mt-6">
                <FieldLabel htmlFor="rq-desc" hint="What happens, how often, and who should join.">Description</FieldLabel>
                <textarea id="rq-desc" value={desc} onChange={(e) => setDesc(e.target.value)} rows={4} maxLength={600}
                  placeholder="We play every Sunday at 7am on the main ground. All levels welcome, bring your own boots."
                  className={`${FIELD} resize-none py-3 leading-relaxed`} />
                <p className="mt-1.5 text-right text-[12px] text-ink-3 tabular">{desc.length}/600</p>
              </div>
            </Step>

            <Step n={4} title="Set the rules" hint="Optional. Two or three is plenty; you can change them later.">
              <RulesEditor rules={rules} onChange={setRules} />
            </Step>

            <Step n={5} title="Who can join and post" hint="You can change both later in its settings.">
              <AccessPicker privacy={privacy} onPrivacy={setPrivacy} leadersOnly={leadersOnly} onLeadersOnly={setLeadersOnly} />
            </Step>

            <Step n={6} title="For the Orbit team" hint="Only the team sees this.">
              <FieldLabel htmlFor="rq-contact" hint={kind === "club" ? "The club's email, Instagram, or a coordinator's name, so we can check it's real." : "Optional: an email or Instagram if we have a question."}>
                {kind === "club" ? "How we can check the club" : "Contact"}
              </FieldLabel>
              <input id="rq-contact" value={contact} onChange={(e) => setContact(e.target.value)} maxLength={120}
                placeholder={kind === "club" ? "robotics@muj.manipal.edu or @mujrobotics" : "you@muj.manipal.edu"} className={`${FIELD} h-12`} />
              <div className="mt-5">
                <FieldLabel htmlFor="rq-note">Anything else?</FieldLabel>
                <textarea id="rq-note" value={note} onChange={(e) => setNote(e.target.value)} rows={2} maxLength={600}
                  placeholder="Who else runs it with you, how many people already meet…" className={`${FIELD} resize-none py-3 leading-relaxed`} />
              </div>
            </Step>

            <div className="flex flex-col gap-3 border-t border-line pt-7 sm:flex-row sm:items-center">
              <SolidButton onClick={submit} disabled={busy} className="h-12 px-7 text-[15px]">
                {busy ? "Sending…" : uid ? "Send request" : "Sign in to send"}{!busy && <ArrowRight size={17} weight="bold" />}
              </SolidButton>
              {error ? <p className="text-[13.5px] text-danger">{error}</p>
                : missing.length > 0 && <p className="text-[13px] text-ink-3">Still needs {missing.join(", ")}.</p>}
            </div>
          </div>

          <aside className="space-y-4 lg:sticky lg:top-6 lg:self-start">
            <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-ink-3">How it'll look</p>
            <ClubCard club={preview} className="!w-full" />
            <MyRequests requests={requests} onOpen={onOpenCommunity}
              onWithdraw={async (r) => { try { await db.withdrawCommunityRequest(r.id); } catch { setError("That did not withdraw. Try again."); } }} />
          </aside>
        </div>
      </div>
    </Screen>
  );
}
