import { useState } from "react";
import { Link } from "react-router-dom";
import { Icon } from "./ui/Primitives.jsx";
import { signInWithGoogle, saveProfile, fetchProfile } from "../lib/authService.js";
import "./login-page.css";

function GoogleMark({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true" className="shrink-0">
      <path fill="#FFC107" d="M43.611 20.083H42V20H24v8h11.303c-1.649 4.657-6.08 8-11.303 8-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 12.955 4 4 12.955 4 24s8.955 20 20 20 20-8.955 20-20c0-1.341-.138-2.65-.389-3.917z"/>
      <path fill="#FF3D00" d="m6.306 14.691 6.571 4.819C14.655 15.108 18.961 12 24 12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 16.318 4 9.656 8.337 6.306 14.691z"/>
      <path fill="#4CAF50" d="M24 44c5.166 0 9.86-1.977 13.409-5.192l-6.19-5.238A11.91 11.91 0 0 1 24 36c-5.202 0-9.619-3.317-11.283-7.946l-6.522 5.025C9.505 39.556 16.227 44 24 44z"/>
      <path fill="#1976D2" d="M43.611 20.083H42V20H24v8h11.303a12.04 12.04 0 0 1-4.087 5.571l.003-.002 6.19 5.238C36.971 39.205 44 34 44 24c0-1.341-.138-2.65-.389-3.917z"/>
    </svg>
  );
}

export function Onboarding({ signup, switchModeTo, onSignInStart, onDone, onGuest }) {
  const [name, setName] = useState("");
  const [needsName, setNeedsName] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const showName = signup || needsName;

  async function finish(event) {
    event.preventDefault();
    if (loading || (showName && !name.trim())) return;
    onSignInStart();
    setLoading(true);
    setErrorMsg("");
    try {
      const user = await signInWithGoogle();
      if (!user) return;

      const existing = await fetchProfile(user.uid);
      if (!showName && !existing?.name) {
        setName(user.displayName || "");
        setNeedsName(true);
        return;
      }
      const finalName = showName ? name.trim() : existing.name;
      if (showName) await saveProfile(user.uid, { name: finalName });
      onDone(finalName, existing?.interests || []);
    } catch (err) {
      setErrorMsg(err?.message || "Couldn't sign in with Google. Try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="orbit-auth">
      <div className="orbit-auth-art" aria-hidden="true" />

      <main className="orbit-auth-main">
        <header className="orbit-auth-top">
          <Link to="/" className="orbit-auth-back"><Icon name="arrow_back" size={17} />Back to Orbit</Link>
        </header>

        <div className="orbit-auth-content">
          <h1>{signup ? "Create your account" : needsName ? "Set your display name" : "Welcome back"}</h1>
          <p>
            {showName ? "Choose the name people will see on Orbit." : "Sign in to Orbit with your Google account."}
          </p>

          <form className="orbit-auth-form" onSubmit={finish} aria-busy={loading}>
            {showName && (
              <div className="orbit-auth-field">
                <label htmlFor="ob-name">Display name</label>
                <input
                  id="ob-name"
                  autoComplete="nickname"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  maxLength={60}
                  placeholder="e.g. Atharva T"
                  required
                />
              </div>
            )}
            <button className="orbit-auth-google" type="submit" disabled={loading || (showName && !name.trim())}>
              {loading ? <span className="orbit-auth-spinner" aria-hidden="true" /> : <GoogleMark />}
              {loading ? "Connecting to Google…" : "Continue with Google"}
            </button>
            {errorMsg && <p role="alert" className="orbit-auth-error">{errorMsg}</p>}
          </form>

          <p className="orbit-auth-agreement">
            By continuing you agree to our <Link to="/terms">Terms</Link> and <Link to="/privacy">Privacy Policy</Link>.
          </p>
          {!loading && (
            <p className="orbit-auth-switch">
              {signup ? "Already have an account? " : "New to Orbit? "}
              <Link to={switchModeTo}>{signup ? "Log in" : "Create an account"}</Link>
            </p>
          )}
        </div>

        <footer className="orbit-auth-footer">
          <button type="button" onClick={onGuest} disabled={loading}>
            Continue as guest <Icon name="arrow_forward" size={16} />
          </button>
        </footer>
      </main>
    </div>
  );
}
