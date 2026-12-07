import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, Check } from "@phosphor-icons/react";
import { signInWithGoogle, saveProfile, fetchProfile } from "../lib/authService.js";
import { CATEGORIES } from "../data/constants.js";
import { DEMO_EVENTS } from "../data/demoData.js";
import { Icon, cx } from "./ui/Primitives.jsx";
import { EventArt } from "./orbit/EventArt.jsx";
import { OrbitMark, Wordmark } from "./orbit/Brand.jsx";

// Sign in and sign up, rebuilt as one short flow:
//   sign in:  Google, and straight back to where you were.
//   sign up:  Google, then the name people see, then what you're into, then in.
// Someone signing in whose profile has no name yet gets the same name step.

function GoogleMark({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true" className="shrink-0">
      <path fill="#FFC107" d="M43.611 20.083H42V20H24v8h11.303c-1.649 4.657-6.08 8-11.303 8-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 12.955 4 4 12.955 4 24s8.955 20 20 20 20-8.955 20-20c0-1.341-.138-2.65-.389-3.917z"/>
      <path fill="#FF3D00" d="m6.306 14.691 6.571 4.819C14.655 15.108 18.961 12 24 12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 16.318 4 9.656 8.337 6.306 14.691z"/>
      <path fill="#4CAF50" d="M24 44c5.166 0 9.86-1.977 13.409-5.192l-6.19-5.238A11.91 11.91 0 0 1 24 36c-5.202 0-9.619-3.317-11.283-7.946l-6.522 5.025C9.505 39.556 16.227 44 24 44z"/>
      <path fill="#1976D2" d="M43.611 20.083H42V20H24v8h11.303a12.04 12.04 0 0 1-4.087 5.571l.003-.002 6.19 5.238C36.971 39.205 44 34 44 24c0-1.341-.138-2.65-.389-3.917z"/>
    </svg>
  );
}

// Three columns of posters drifting up and down behind the pitch.
function PosterWall() {
  const cols = useMemo(() => {
    const list = DEMO_EVENTS;
    return [0, 1, 2].map((c) => list.filter((_, i) => i % 3 === c));
  }, []);
  return (
    <div className="absolute inset-0 grid grid-cols-3 gap-4 overflow-hidden px-4" aria-hidden="true">
      {cols.map((col, c) => (
        <div key={c} className="relative">
          <div
            className="flex flex-col gap-4 animate-marquee-y"
            style={{ animationDuration: `${46 + c * 9}s`, animationDirection: c === 1 ? "reverse" : "normal" }}
          >
            {[...col, ...col].map((e, i) => (
              <EventArt key={`${e.id}-${i}`} event={e} className="aspect-[4/5] w-full shrink-0 rounded-[22px]" />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function Steps({ step }) {
  const order = ["auth", "name", "interests"];
  const at = order.indexOf(step);
  return (
    <ol className="flex items-center gap-2" aria-label="Sign up progress">
      {order.map((s, i) => (
        <li key={s} className={cx("h-1.5 rounded-full transition-all duration-500",
          i < at ? "w-6 bg-ink" : i === at ? "w-10 bg-accent" : "w-6 bg-line")} />
      ))}
    </ol>
  );
}

export function Onboarding({ signup, switchModeTo, onSignInStart, onDone, onGuest }) {
  const [step, setStep] = useState("auth");
  const [uid, setUid] = useState(null);
  const [name, setName] = useState("");
  const [picked, setPicked] = useState([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const showSteps = signup || step !== "auth";

  async function google() {
    if (loading) return;
    onSignInStart();
    setLoading(true);
    setErrorMsg("");
    try {
      const user = await signInWithGoogle();
      if (!user) return; // handed off to a redirect, or the popup was closed
      const existing = await fetchProfile(user.uid);
      setUid(user.uid);
      if (!signup && existing?.name) {
        onDone(existing.name, existing.interests || []);
        return;
      }
      setName(existing?.name || user.displayName || "");
      setPicked(existing?.interests || []);
      setStep("name");
    } catch (err) {
      setErrorMsg(err?.message || "Couldn't sign in with Google. Try again.");
    } finally {
      setLoading(false);
    }
  }

  async function finish() {
    if (loading) return;
    setLoading(true);
    setErrorMsg("");
    try {
      await saveProfile(uid, { name: name.trim(), interests: picked });
      setStep("done");
    } catch (err) {
      setErrorMsg(err?.message || "Couldn't save that. Try again.");
    } finally {
      setLoading(false);
    }
  }

  const toggle = (n) => setPicked((p) => (p.includes(n) ? p.filter((x) => x !== n) : [...p, n]));
  const first = name.trim().split(/\s+/)[0];

  return (
    <div className="fixed inset-0 grid bg-bg text-ink lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
      {/* Pitch side */}
      <aside className="relative hidden overflow-hidden bg-[#0B0B0C] lg:block">
        <PosterWall />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B0B0C] via-[#0B0B0C]/55 to-[#0B0B0C]/20" />
        <div className="absolute inset-x-0 bottom-0 p-12">
          <p className="text-[12px] font-bold uppercase tracking-[0.16em] text-[#FF8A66]">Manipal University Jaipur</p>
          <h2 className="mt-3 max-w-[13ch] font-display text-[64px] font-bold leading-[0.92] tracking-[-0.045em] text-white">
            Every night out at MUJ, in one place.
          </h2>
          <p className="mt-4 max-w-[42ch] text-[16px] leading-relaxed text-white/70">
            Fests, gigs, workshops and the clubs behind them. Save what you like, get your pass, show the QR at the door.
          </p>
        </div>
      </aside>

      {/* Form side */}
      <main className="relative flex min-h-0 flex-col overflow-y-auto px-6 py-6 sm:px-12">
        <header className="flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5" aria-label="Orbit">
            <OrbitMark size={34} />
            <Wordmark size={22} />
          </Link>
          <Link to="/" className="inline-flex h-10 items-center gap-1.5 rounded-full px-3 text-[13px] font-semibold text-ink-2 hover:bg-bg-sunken hover:text-ink">
            <ArrowLeft size={15} weight="bold" />Back to the site
          </Link>
        </header>

        {/* Phones get a strip of posters instead of the wall. */}
        <div className="no-scrollbar -mx-6 mt-6 overflow-hidden lg:hidden" aria-hidden="true">
          <div className="flex w-max gap-3 animate-marquee" style={{ animationDuration: "50s" }}>
            {[...DEMO_EVENTS, ...DEMO_EVENTS].map((e, i) => (
              <EventArt key={`${e.id}-${i}`} event={e} className="aspect-[4/5] w-[104px] shrink-0 rounded-2xl" />
            ))}
          </div>
        </div>

        <div className="mx-auto flex w-full max-w-[420px] flex-1 flex-col justify-center py-10">
          {showSteps && step !== "done" && <Steps step={step} />}

          {step === "auth" && (
            <div key="auth" className="animate-slide-up">
              <h1 className={cx("font-display text-[44px] font-bold leading-[0.95] tracking-[-0.04em]", showSteps && "mt-6")}>
                {signup ? "Join Orbit." : "Welcome back."}
              </h1>
              <p className="mt-3 text-[15.5px] leading-relaxed text-ink-2">
                {signup
                  ? "Your campus, every event and club, one account. It takes under a minute."
                  : "Sign in to see your passes, your clubs and what's on tonight."}
              </p>
              <button
                type="button"
                onClick={google}
                disabled={loading}
                className="mt-8 flex h-14 w-full items-center justify-center gap-3 rounded-full bg-solid text-[15.5px] font-bold text-solid-ink transition-[background-color,transform] hover:bg-solid-press active:scale-[0.98] disabled:opacity-70"
              >
                {loading
                  ? <span className="h-5 w-5 animate-spin rounded-full border-2 border-current border-t-transparent" />
                  : <span className="grid h-7 w-7 place-items-center rounded-full bg-white"><GoogleMark size={17} /></span>}
                {loading ? "Opening Google…" : "Continue with Google"}
              </button>
              {errorMsg && <p role="alert" className="mt-3 text-[13.5px] text-danger">{errorMsg}</p>}
              <p className="mt-4 text-[12.5px] leading-relaxed text-ink-3">
                By continuing you agree to our <Link to="/terms" className="font-semibold text-ink-2 underline underline-offset-2">Terms</Link> and{" "}
                <Link to="/privacy" className="font-semibold text-ink-2 underline underline-offset-2">Privacy Policy</Link>.
              </p>

              <div className="mt-10 flex flex-col gap-3 border-t border-line pt-6">
                <p className="text-[14px] text-ink-2">
                  {signup ? "Already on Orbit? " : "New here? "}
                  <Link to={switchModeTo} className="font-bold text-ink underline underline-offset-4 decoration-accent decoration-2">
                    {signup ? "Sign in" : "Create an account"}
                  </Link>
                </p>
                <button type="button" onClick={onGuest} disabled={loading}
                  className="inline-flex w-fit items-center gap-1.5 text-[14px] font-semibold text-ink-2 hover:text-ink">
                  Just looking? Continue as a guest <ArrowRight size={15} weight="bold" />
                </button>
              </div>
            </div>
          )}

          {step === "name" && (
            <form key="name" className="animate-slide-up" onSubmit={(e) => { e.preventDefault(); if (name.trim()) setStep("interests"); }}>
              <h1 className="mt-6 font-display text-[44px] font-bold leading-[0.95] tracking-[-0.04em]">What should we call you?</h1>
              <p className="mt-3 text-[15.5px] text-ink-2">This is the name other students see on your posts and passes.</p>
              <label htmlFor="ob-name" className="sr-only">Display name</label>
              <input
                id="ob-name"
                autoFocus
                autoComplete="nickname"
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={60}
                placeholder="e.g. Atharva T"
                className="mt-8 h-16 w-full rounded-[20px] bg-bg-raised px-5 font-display text-[24px] font-semibold text-ink shadow-[0_0_0_1px_rgb(var(--line))] outline-none transition-shadow placeholder:text-ink-3 focus:shadow-[0_0_0_2px_rgb(var(--ink))]"
              />
              <button type="submit" disabled={!name.trim()}
                className="mt-5 flex h-14 w-full items-center justify-center gap-2 rounded-full bg-solid text-[15.5px] font-bold text-solid-ink transition-[background-color,transform] hover:bg-solid-press active:scale-[0.98] disabled:opacity-40">
                Continue <ArrowRight size={17} weight="bold" />
              </button>
            </form>
          )}

          {step === "interests" && (
            <div key="interests" className="animate-slide-up">
              <h1 className="mt-6 font-display text-[44px] font-bold leading-[0.95] tracking-[-0.04em]">
                What are you into{first ? `, ${first}` : ""}?
              </h1>
              <p className="mt-3 text-[15.5px] text-ink-2">Pick a few. Clubs and events like these show up first for you.</p>
              <div className="mt-7 flex flex-wrap gap-2">
                {CATEGORIES.map((c, i) => {
                  const on = picked.includes(c.name);
                  return (
                    <button
                      key={c.name}
                      type="button"
                      onClick={() => toggle(c.name)}
                      aria-pressed={on}
                      className={cx(
                        "inline-flex h-11 items-center gap-2 rounded-full px-4 text-[14px] font-semibold transition-[background-color,color,transform] duration-200 active:scale-95 reveal",
                        on ? "bg-solid text-solid-ink" : "bg-bg-raised text-ink shadow-[0_0_0_1px_rgb(var(--line))] hover:bg-bg-sunken"
                      )}
                      style={{ "--i": Math.min(i, 12) * 0.4 }}
                    >
                      {on ? <Check size={16} weight="bold" className="text-accent" /> : <Icon name={c.msr} size={16} className="text-ink-2" />}
                      {c.name}
                    </button>
                  );
                })}
              </div>
              {errorMsg && <p role="alert" className="mt-3 text-[13.5px] text-danger">{errorMsg}</p>}
              <div className="mt-8 flex items-center gap-3">
                <button type="button" onClick={() => setStep("name")}
                  className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-bg-sunken text-ink hover:bg-line" aria-label="Back">
                  <ArrowLeft size={18} weight="bold" />
                </button>
                <button type="button" onClick={finish} disabled={loading}
                  className="flex h-14 flex-1 items-center justify-center gap-2 rounded-full bg-solid text-[15.5px] font-bold text-solid-ink transition-[background-color,transform] hover:bg-solid-press active:scale-[0.98] disabled:opacity-60">
                  {loading ? "Saving…" : picked.length ? `Continue with ${picked.length}` : "Skip for now"}
                  {!loading && <ArrowRight size={17} weight="bold" />}
                </button>
              </div>
            </div>
          )}

          {step === "done" && (
            <div key="done" className="animate-slide-up text-center">
              <span className="relative mx-auto grid h-24 w-24 place-items-center">
                <span className="absolute inset-0 animate-ping rounded-full bg-accent/25" style={{ animationIterationCount: 2 }} />
                <span className="relative grid h-24 w-24 place-items-center rounded-full bg-accent text-white">
                  <Check size={42} weight="bold" />
                </span>
              </span>
              <h1 className="mt-8 font-display text-[46px] font-bold leading-[0.95] tracking-[-0.04em]">You're in{first ? `, ${first}` : ""}.</h1>
              <p className="mx-auto mt-3 max-w-[34ch] text-[15.5px] text-ink-2">
                Home is set up for you. Start with what's on this week and join a few clubs.
              </p>
              <button type="button" onClick={() => onDone(name.trim(), picked)}
                className="mt-8 flex h-14 w-full items-center justify-center gap-2 rounded-full bg-solid text-[15.5px] font-bold text-solid-ink transition-[background-color,transform] hover:bg-solid-press active:scale-[0.98]">
                Take me to Orbit <ArrowRight size={17} weight="bold" />
              </button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
