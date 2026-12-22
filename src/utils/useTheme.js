import { useEffect, useLayoutEffect, useRef, useState, useCallback } from "react";
import { flushSync } from "react-dom";

const STORAGE_KEY = "orbit_theme";
const NOTICE_KEY = "orbit_theme_notice";
const MODES = ["light", "dark", "system"];

function getInitialMode() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (MODES.includes(saved)) return saved;
  } catch { /* localStorage unavailable — fall through to the default */ }
  return "system";
}

// Only announce the automatic choice once, and only when it WAS automatic.
// Someone who already picked a theme is not told about a decision they made.
function shouldAnnounce() {
  try {
    if (localStorage.getItem(NOTICE_KEY)) return false;
    return !MODES.includes(localStorage.getItem(STORAGE_KEY));
  } catch { return false; }
}

const prefersDark = () => {
  try {
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  } catch {
    // No matchMedia means no signal either way, so pick the lighter default
    // rather than assuming dark.
    return false;
  }
};

export function useTheme() {
  // `mode` is what the user chose; `theme` is what is actually painted.
  // They differ only while mode === "system".
  const [mode, setMode] = useState(getInitialMode);
  const [systemDark, setSystemDark] = useState(prefersDark);
  const [announcing, setAnnouncing] = useState(shouldAnnounce);
  const activeReveal = useRef(null);

  // Track the OS preference for as long as "system" is selected.
  useEffect(() => {
    if (mode !== "system") return;
    let mq;
    try {
      mq = window.matchMedia("(prefers-color-scheme: dark)");
    } catch {
      return;
    }
    const onChange = (e) => setSystemDark(e.matches);
    setSystemDark(mq.matches);
    // Safari < 14 only has the deprecated addListener form.
    if (mq.addEventListener) mq.addEventListener("change", onChange);
    else mq.addListener(onChange);
    return () => {
      if (mq.removeEventListener) mq.removeEventListener("change", onChange);
      else mq.removeListener(onChange);
    };
  }, [mode]);

  const theme = mode === "system" ? (systemDark ? "dark" : "light") : mode;

  useLayoutEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, mode); } catch { /* ignore */ }
  }, [mode]);

  const dismissThemeNotice = useCallback(() => {
    setAnnouncing(false);
    try { localStorage.setItem(NOTICE_KEY, "1"); } catch { /* ignore */ }
  }, []);

  const setThemeMode = useCallback((next, button) => {
    if (!MODES.includes(next)) return;
    const nextSystemDark = next === "system" && prefersDark();
    const nextTheme = next === "system" ? (nextSystemDark ? "dark" : "light") : next;
    const apply = () => {
      if (next === "system") setSystemDark(nextSystemDark);
      setMode(next);
      dismissThemeNotice();
    };

    const root = document.documentElement;
    const clearReveal = () => {
      root.removeAttribute("data-theme-reveal");
      root.style.removeProperty("--theme-reveal-origin");
      root.style.removeProperty("--theme-reveal-radius");
    };

    if (activeReveal.current) {
      activeReveal.current.skipTransition();
      activeReveal.current = null;
      clearReveal();
    }

    if (!button || nextTheme === theme || !document.startViewTransition ||
        window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      apply();
      return;
    }

    const rect = button.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    const radius = Math.hypot(
      Math.max(x, root.clientWidth - x),
      Math.max(y, root.clientHeight - y),
    );
    const reveal = document.startViewTransition(() => {
      if (activeReveal.current !== reveal) return;
      root.style.setProperty("--theme-reveal-origin", `${x}px ${y}px`);
      root.style.setProperty("--theme-reveal-radius", `${Math.ceil(radius)}px`);
      root.setAttribute("data-theme-reveal", "");
      flushSync(apply);
    });
    activeReveal.current = reveal;
    // A skipped snapshot can reject ready even though the theme update succeeds.
    reveal.ready.catch(() => {});
    const finish = () => {
      if (activeReveal.current !== reveal) return;
      activeReveal.current = null;
      clearReveal();
    };
    reveal.finished.then(finish, finish);
  }, [theme, dismissThemeNotice]);

  const toggleTheme = useCallback(() => {
    setThemeMode(theme === "dark" ? "light" : "dark");
  }, [theme, setThemeMode]);

  return {
    theme,
    mode,
    toggleTheme,
    setThemeMode,
    // The resolved theme, but only while it is still worth explaining.
    themeNotice: announcing ? theme : null,
    dismissThemeNotice,
  };
}
