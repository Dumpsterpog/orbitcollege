import { useEffect, useRef, useState } from "react";
import {
  ArrowSquareOut, Bell, Bug, CaretRight, Check, EnvelopeSimple, Flag, Info, Lightbulb, Palette, PencilSimple, Question,
  SealCheck, ShieldCheck, SignIn, SignOut, Sparkle, UserCircle, UsersThree,
} from "@phosphor-icons/react";
import { CATEGORIES } from "../data/constants.js";
import { Avatar, Icon, Switch, cx } from "./ui/Primitives.jsx";
import { Screen } from "./ui/Layout.jsx";
import { ClubMark } from "./orbit/ClubCard.jsx";

// One scrolling page, with the list of sections beside it on wide screens:
// the list follows the scroll, and picking one scrolls to it.

const SECTIONS = [
  { id: "account", label: "Account", Icon: UserCircle },
  { id: "appearance", label: "Appearance", Icon: Palette },
  { id: "notifications", label: "Notifications", Icon: Bell },
  { id: "interests", label: "Interests", Icon: Sparkle },
  { id: "clubs", label: "Your clubs", Icon: UsersThree },
  { id: "privacy", label: "Privacy and safety", Icon: ShieldCheck },
  { id: "help", label: "Help", Icon: Question },
  { id: "about", label: "About", Icon: Info },
];

const MAIL = "team.orbit@gmail.com";
const mail = (subject) => { window.location.href = `mailto:${MAIL}?subject=${encodeURIComponent(subject)}`; };

function Section({ id, title, subtitle, children, action }) {
  return (
    <section id={`set-${id}`} data-section={id} className="scroll-mt-24 rounded-[28px] bg-bg-raised p-5 shadow-[0_0_0_1px_rgb(var(--line))] sm:p-7">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="font-display text-[22px] font-bold tracking-[-0.02em] text-ink">{title}</h2>
          {subtitle && <p className="mt-1 max-w-[60ch] text-[14px] leading-relaxed text-ink-2">{subtitle}</p>}
        </div>
        {action}
      </div>
      <div className="mt-5">{children}</div>
    </section>
  );
}

function Row({ Icon: Glyph, title, body, children, onClick, last }) {
  const Tag = onClick ? "button" : "div";
  return (
    <Tag type={onClick ? "button" : undefined} onClick={onClick}
      className={cx("flex w-full items-center gap-4 py-3.5 text-left", !last && "border-b border-line",
        onClick && "group/row -mx-3 rounded-2xl px-3 transition-colors hover:bg-bg-sunken")}
      style={onClick ? { width: "calc(100% + 1.5rem)" } : undefined}>
      {Glyph && (
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-bg-sunken text-ink group-hover/row:bg-bg-raised">
          <Glyph size={20} weight="bold" />
        </span>
      )}
      <span className="min-w-0 flex-1">
        <span className="block text-[15px] font-semibold text-ink">{title}</span>
        {body && <span className="mt-0.5 block text-[13px] leading-normal text-ink-2">{body}</span>}
      </span>
      {children}
    </Tag>
  );
}

function Soon() {
  return <span className="shrink-0 rounded-full bg-bg-sunken px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-ink-3">Soon</span>;
}

// A tiny drawing of Orbit in each theme, so the choice is seen, not read.
function ThemePreview({ kind }) {
  const pane = (dark) => (
    <span className={cx("flex h-full flex-1 gap-1.5 p-2", dark ? "bg-[#0A0A0B]" : "bg-[#F5F4F0]")}>
      <span className={cx("w-3 rounded-md", dark ? "bg-[#1E1E21]" : "bg-white shadow-[0_0_0_1px_rgba(0,0,0,.06)]")} />
      <span className="flex flex-1 flex-col gap-1.5">
        <span className={cx("h-2 w-2/3 rounded", dark ? "bg-[#F4F3EF]" : "bg-[#111113]")} />
        <span className="h-9 rounded-md bg-gradient-to-br from-[#F04E23] to-[#7A1E0B]" />
        <span className="flex gap-1">
          <span className={cx("h-6 flex-1 rounded", dark ? "bg-[#19191B]" : "bg-white shadow-[0_0_0_1px_rgba(0,0,0,.06)]")} />
          <span className={cx("h-6 flex-1 rounded", dark ? "bg-[#19191B]" : "bg-white shadow-[0_0_0_1px_rgba(0,0,0,.06)]")} />
        </span>
      </span>
    </span>
  );
  return (
    <span className="flex h-28 w-full overflow-hidden rounded-2xl">
      {kind === "system" ? <>{pane(false)}{pane(true)}</> : pane(kind === "dark")}
    </span>
  );
}

export function SettingsScreen({
  user, theme, mode, onSetTheme, onLogout, onEditProfile,
  notifPrefs = {}, onNotifChange, appVersion = "0.1.0",
  joinedCommunities = [], onOpenCommunity, onGoToExplore,
}) {
  const [active, setActive] = useState("account");
  const root = useRef(null);
  const themeMode = mode || theme;
  const interests = user.interests || [];
  const verified = user.verified;

  // Which section is under the top of the page.
  useEffect(() => {
    const scroller = root.current?.closest(".orbit-screen");
    const nodes = [...(root.current?.querySelectorAll("[data-section]") || [])];
    if (!scroller || nodes.length === 0) return undefined;
    const io = new IntersectionObserver((entries) => {
      const seen = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
      if (seen[0]) setActive(seen[0].target.dataset.section);
    }, { root: scroller, rootMargin: "-15% 0px -70% 0px" });
    nodes.forEach((n) => io.observe(n));
    return () => io.disconnect();
  }, []);

  const jump = (id) => {
    setActive(id);
    document.getElementById(`set-${id}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <Screen>
      <div ref={root} className="mx-auto w-full max-w-[1180px] px-5 pb-20 pt-4 sm:px-8 lg:px-10 lg:pt-10">
        <header className="reveal">
          <h1 className="font-display text-[44px] font-bold leading-none tracking-[-0.04em] text-ink sm:text-[56px]">Settings</h1>
          <p className="mt-2 text-[15px] text-ink-2">Your account, how Orbit looks, and what it tells you about.</p>
        </header>

        <div className="mt-8 grid items-start gap-8 lg:grid-cols-[230px_minmax(0,1fr)]">
          <nav className="no-scrollbar -mx-5 flex gap-1 overflow-x-auto px-5 lg:sticky lg:top-10 lg:mx-0 lg:flex-col lg:overflow-visible lg:px-0" aria-label="Settings sections">
            {SECTIONS.map(({ id, label, Icon: Glyph }) => (
              <button key={id} type="button" onClick={() => jump(id)} aria-current={active === id ? "true" : undefined}
                className={cx("flex h-11 shrink-0 items-center gap-3 rounded-2xl px-3.5 text-left text-[14px] font-semibold transition-[background-color,color] duration-200",
                  active === id ? "bg-solid text-solid-ink" : "text-ink-2 hover:bg-bg-sunken hover:text-ink")}>
                <Glyph size={18} weight={active === id ? "fill" : "regular"} />
                {label}
              </button>
            ))}
            <button type="button" onClick={onLogout}
              className="mt-2 hidden h-11 items-center gap-3 rounded-2xl px-3.5 text-left text-[14px] font-semibold text-danger hover:bg-danger-wash lg:flex">
              {verified ? <SignOut size={18} /> : <SignIn size={18} />}
              {verified ? "Sign out" : "Sign in"}
            </button>
          </nav>

          <div className="flex min-w-0 flex-col gap-5">
            <Section id="account" title="Account">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
                <Avatar name={user.name || "Guest"} src={user.avatarUrl} size={76} />
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-2 font-display text-[26px] font-bold leading-tight text-ink">
                    <span className="truncate">{user.name || "Guest"}</span>
                    {verified && <SealCheck size={22} weight="fill" className="shrink-0 text-accent" aria-label="Signed in" />}
                  </p>
                  <p className="truncate text-[14px] text-ink-2">{verified ? user.email : "You're browsing as a guest"}</p>
                </div>
                {verified ? (
                  <button type="button" onClick={onEditProfile}
                    className="inline-flex h-11 items-center gap-2 rounded-full bg-solid px-5 text-[14px] font-bold text-solid-ink hover:bg-solid-press">
                    <PencilSimple size={16} weight="bold" />Edit profile
                  </button>
                ) : (
                  <button type="button" onClick={onLogout}
                    className="inline-flex h-11 items-center gap-2 rounded-full bg-solid px-5 text-[14px] font-bold text-solid-ink hover:bg-solid-press">
                    <SignIn size={16} weight="bold" />Sign in with Google
                  </button>
                )}
              </div>
              {verified && (
                <div className="mt-6 border-t border-line">
                  <Row Icon={ShieldCheck} title="Signed in with Google" body="There is no separate Orbit password to remember or lose." last>
                    <Check size={18} weight="bold" className="text-c-green" />
                  </Row>
                </div>
              )}
            </Section>

            <Section id="appearance" title="Appearance"
              subtitle={themeMode === "system" ? `Following your device, which is ${theme} right now.` : "Pick System to follow your device's setting."}>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3" role="radiogroup" aria-label="Theme">
                {[["system", "System"], ["light", "Light"], ["dark", "Dark"]].map(([key, label]) => {
                  const on = themeMode === key;
                  return (
                    <button key={key} type="button" role="radio" aria-checked={on} onClick={(event) => onSetTheme(key, event.currentTarget)}
                      className={cx("rounded-[22px] p-2 text-left transition-[box-shadow,transform] duration-200 active:scale-[0.98]",
                        on ? "shadow-[0_0_0_2px_rgb(var(--ink))]" : "shadow-[0_0_0_1px_rgb(var(--line))] hover:shadow-[0_0_0_1px_rgb(var(--line-strong))]")}>
                      <ThemePreview kind={key} />
                      <span className="flex items-center justify-between px-2 pb-1 pt-3">
                        <span className="text-[14.5px] font-semibold text-ink">{label}</span>
                        <span className={cx("grid h-5 w-5 place-items-center rounded-full", on ? "bg-solid text-solid-ink" : "shadow-[0_0_0_1.5px_rgb(var(--line-strong))]")}>
                          {on && <Check size={12} weight="bold" />}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </Section>

            <Section id="notifications" title="Notifications"
              subtitle="Delivery isn't built yet. These switches save for this session so you can tell us what you'd want.">
              <Row Icon={Bell} title="Event reminders" body="A nudge before events you have a pass for.">
                <Switch label="Event reminders" checked={notifPrefs.events} onChange={(v) => onNotifChange("events", v)} />
              </Row>
              <Row Icon={UsersThree} title="Club posts" body="New posts in clubs you have joined.">
                <Switch label="Club posts" checked={notifPrefs.posts} onChange={(v) => onNotifChange("posts", v)} />
              </Row>
              <Row Icon={EnvelopeSimple} title="Replies" body="When someone replies to you." last>
                <Switch label="Replies" checked={notifPrefs.replies} onChange={(v) => onNotifChange("replies", v)} />
              </Row>
            </Section>

            <Section id="interests" title="Interests" subtitle="Clubs and events like these are shown to you first."
              action={verified && (
                <button type="button" onClick={onEditProfile} className="h-10 shrink-0 rounded-full px-4 text-[13px] font-semibold text-ink-2 hover:bg-bg-sunken hover:text-ink">Edit</button>
              )}>
              {interests.length === 0 ? (
                <p className="rounded-2xl bg-bg-sunken px-4 py-5 text-[14px] text-ink-2">None picked yet, so everything is shown in the same order.</p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {interests.map((name) => {
                    const cat = CATEGORIES.find((x) => x.name === name);
                    return (
                      <span key={name} className="inline-flex h-10 items-center gap-2 rounded-full bg-bg-sunken px-4 text-[13.5px] font-semibold text-ink">
                        <Icon name={cat?.msr || "interests"} size={15} className="text-ink-2" />{name}
                      </span>
                    );
                  })}
                </div>
              )}
            </Section>

            <Section id="clubs" title="Your clubs"
              subtitle={joinedCommunities.length ? `You're in ${joinedCommunities.length}. Leave one from its own page.` : "You haven't joined any yet."}>
              {joinedCommunities.length === 0 ? (
                <button type="button" onClick={onGoToExplore}
                  className="inline-flex h-11 items-center gap-2 rounded-full bg-solid px-5 text-[14px] font-bold text-solid-ink hover:bg-solid-press">
                  <UsersThree size={17} weight="bold" />Find clubs
                </button>
              ) : (
                <div className="grid gap-1 sm:grid-cols-2">
                  {joinedCommunities.map((c) => (
                    <button key={c.id} type="button" onClick={() => onOpenCommunity?.(c)}
                      className="flex items-center gap-3 rounded-2xl p-2.5 text-left transition-colors hover:bg-bg-sunken">
                      <ClubMark club={c} size={42} />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[14.5px] font-semibold text-ink">{(c.name || "").split(" — ")[0]}</span>
                        <span className="block truncate text-[12.5px] text-ink-2">{c.members} members · {c.category}</span>
                      </span>
                      <CaretRight size={16} className="text-ink-3" />
                    </button>
                  ))}
                </div>
              )}
            </Section>

            <Section id="privacy" title="Privacy and safety">
              <Row Icon={Flag} title="Report a problem" body="Tell us about content or behaviour on Orbit." onClick={() => mail("Orbit report")}>
                <ArrowSquareOut size={17} className="text-ink-3" />
              </Row>
              <Row Icon={UserCircle} title="Who can see your profile" body="Choose whether other students can find you."><Soon /></Row>
              <Row Icon={ShieldCheck} title="Blocked accounts" body="People you have blocked."><Soon /></Row>
              <Row Icon={EnvelopeSimple} title="Download your data" body="A copy of everything on your account." last><Soon /></Row>
            </Section>

            <Section id="help" title="Help" subtitle={`Orbit is built by students at MUJ. Mail goes to the people who wrote it: ${MAIL}`}>
              <Row Icon={EnvelopeSimple} title="Email support" body={MAIL} onClick={() => mail("Orbit support")}>
                <ArrowSquareOut size={17} className="text-ink-3" />
              </Row>
              <Row Icon={Bug} title="Report a bug" body="What broke, and what you were doing." onClick={() => mail("Orbit bug report")}>
                <ArrowSquareOut size={17} className="text-ink-3" />
              </Row>
              <Row Icon={Lightbulb} title="Suggest a feature" body="Tell us what Orbit is missing." onClick={() => mail("Orbit feature idea")} last>
                <ArrowSquareOut size={17} className="text-ink-3" />
              </Row>
            </Section>

            <Section id="about" title="About">
              <div className="flex items-center gap-4 rounded-2xl bg-[#111113] p-4 text-white">
                <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-[#1d1d20]">
                  <img src="/orbitcollege.png" alt="" className="h-10 w-10 object-contain" />
                </span>
                <div>
                  <p className="font-display text-[22px] font-bold leading-tight">orbit<span className="text-[#FF6840]">.</span></p>
                  <p className="text-[13px] text-white/65">For Manipal University Jaipur · <span className="font-mono">v{appVersion}</span></p>
                </div>
              </div>
              <div className="mt-3">
                <Row Icon={Info} title="Terms of Service" onClick={() => { window.location.href = "/terms"; }}>
                  <CaretRight size={16} className="text-ink-3" />
                </Row>
                <Row Icon={ShieldCheck} title="Privacy Policy" onClick={() => { window.location.href = "/privacy"; }} last>
                  <CaretRight size={16} className="text-ink-3" />
                </Row>
              </div>
            </Section>

            <button type="button" onClick={onLogout}
              className={cx("flex h-14 items-center justify-center gap-2 rounded-full text-[15px] font-bold transition-colors lg:hidden",
                verified ? "bg-danger-wash text-danger" : "bg-solid text-solid-ink")}>
              {verified ? <SignOut size={18} weight="bold" /> : <SignIn size={18} weight="bold" />}
              {verified ? "Sign out" : "Sign in with Google"}
            </button>
          </div>
        </div>
      </div>
    </Screen>
  );
}
