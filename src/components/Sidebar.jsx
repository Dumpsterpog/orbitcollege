import { useState, useRef, useEffect } from "react";
import { CATEGORIES } from "../data/constants.js";
import {
  BookmarkSimple, Bell, Coffee, Compass, Fire, Gear, House, UsersThree,
} from "@phosphor-icons/react";
import { Icon, Avatar, cx } from "./ui/Primitives.jsx";
import "./orbit-sidebar.css";

const RAIL_ICONS = {
  home: House,
  communities: UsersThree,
  saved: BookmarkSimple,
  events: Compass,
  trending: Fire,
  tea: Coffee,
  notifications: Bell,
  settings: Gear,
};

const MAIN = [
  { key: "home", label: "Home", icon: "home" },
  { key: "communities", label: "Communities", icon: "explore" },
  { key: "saved", label: "Saved", icon: "bookmark", action: "saved" },
  { key: "events", label: "Explore", icon: "explore", badgeKey: "events" },
  { key: "tea", label: "Local Tea", icon: "local_cafe", action: "tea" },
  { key: "notifications", label: "Notifications", icon: "notifications", action: "notifications", badgeKey: "notifications" },
];

const BOTTOM = [
  { key: "settings", label: "Preferences", icon: "settings" },
];

const THEMES = [
  { key: "light", label: "Light", icon: "light_mode" },
  { key: "dark", label: "Dark", icon: "dark_mode" },
  { key: "system", label: "System", icon: "computer" },
];

function MenuItem({ icon, label, onClick, danger }) {
  return (
    <button
      role="menuitem"
      onClick={onClick}
      className={cx(
        "flex h-10 w-full items-center gap-3 rounded-xl px-3 text-left text-[13.5px] font-medium transition-colors hover:bg-bg-sunken",
        danger ? "text-c-red" : "text-ink"
      )}
    >
      <Icon name={icon} size={18} className={danger ? "text-c-red" : "text-ink-2"} />
      <span className="flex-1 truncate">{label}</span>
    </button>
  );
}

function Row({ id, icon, label, active, onClick, badge, avatar, title }) {
  const Glyph = RAIL_ICONS[id];
  const accessibleLabel = title || label;
  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={active ? "page" : undefined}
      aria-label={accessibleLabel}
      data-rail-label={accessibleLabel}
      className="orbit-sidebar-control"
    >
      {avatar || (Glyph
        ? <Glyph size={21} weight={active ? "fill" : "regular"} aria-hidden="true" />
        : <Icon name={icon} size={21} />)}
      {badge > 0 && (
        <span className="absolute right-0 top-0 grid min-h-[17px] min-w-[17px] place-items-center rounded-full bg-c-red px-0.5 text-[9px] font-bold tabular-nums leading-none text-white">
          {badge > 99 ? "99+" : badge}
        </span>
      )}
    </button>
  );
}

export function Sidebar({
  active, setActive, onTeaClick, onSearchClick, onCreateClick,
  verified, user, onUnbuilt, joinedCommunities = [], onOpenCommunity, onSupport, onSignOut,
  badges = {},
  floating = false,
  themeMode = "system", onThemeChange, email,
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [hint, setHint] = useState(null);
  const menuRef = useRef(null);

  function showHint(event) {
    const button = event.target.closest("button[data-rail-label]");
    if (!button || button.contains(event.relatedTarget)) return;
    const { top, height } = button.getBoundingClientRect();
    setHint({ label: button.dataset.railLabel, top: top + height / 2 });
  }

  function hideHint(event) {
    const button = event.target.closest("button[data-rail-label]");
    if (button && !button.contains(event.relatedTarget)) setHint(null);
  }

  useEffect(() => {
    if (!menuOpen) return;
    const onDoc = (e) => { if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false); };
    const onKey = (e) => { if (e.key === "Escape") setMenuOpen(false); };
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  const go = (item) => {
    if (item.action === "tea") return onTeaClick();
    // A row that quietly does nothing is worse than one that says why.
    if (item.action === "saved") return onUnbuilt?.("Saved posts aren't built yet");
    if (item.action === "trending") return setActive("communities");
    if (item.action === "notifications") return onUnbuilt?.("Notifications aren't built yet");
    setActive(item.key);
  };

  // Menu items close the menu, then do their thing.
  const choose = (fn) => { setMenuOpen(false); fn?.(); };

  const rows = (items) => items.map(({ key, ...row }) => (
    <Row
      key={key}
      id={key}
      {...row}
      badge={badges[row.badgeKey]}
      active={active === key}
      onClick={() => go({ key, ...row })}
    />
  ));

  return (
    <aside
      className={cx("relative z-30 hidden h-full shrink-0 lg:block", floating ? "lg:w-0" : "w-rail-sm")}
      aria-label="Main navigation"
    >
      <div
        className="orbit-sidebar-rail"
        data-floating={floating || undefined}
        onPointerOver={showHint}
        onPointerOut={hideHint}
        onFocus={showHint}
        onBlur={hideHint}
        onScrollCapture={() => setHint(null)}
      >
        <button type="button" onClick={() => setActive("home")} className="orbit-sidebar-control"
          aria-label="Orbit home" data-rail-label="Orbit home">
          <img src="/orbitcollege.png" alt="" width={22} height={22} className="rounded-md object-contain" />
        </button>

        <nav className="mt-1 flex min-h-0 flex-1 flex-col gap-2">
          <div className="no-scrollbar flex min-h-0 flex-1 flex-col items-center gap-1 overflow-y-auto overflow-x-hidden">
            {rows(MAIN)}
            {joinedCommunities.slice(0, 6).map((c) => {
              const cat = CATEGORIES.find((x) => x.name === c.category);
              const head = (c.name || "").split(" — ")[0];
              return (
                <Row
                  key={c.id}
                  label={head}
                  title={head}
                  onClick={() => onOpenCommunity?.(c)}
                  avatar={
                    <span className="grid h-7 w-7 place-items-center overflow-hidden rounded-lg bg-bg-sunken">
                      {c.avatarUrl
                        ? <img src={c.avatarUrl} alt="" className="h-full w-full object-cover" />
                        : <Icon name={cat?.msr || "groups"} size={16} className={cat?.tint || "text-ink-3"} />}
                    </span>
                  }
                />
              );
            })}
          </div>

          {/* Account and preferences stay at the bottom of the rail. */}
          <div className="flex shrink-0 flex-col">
            <div className="mx-auto mb-1 h-px w-5 shrink-0 bg-current opacity-20" />
            <div className="relative flex flex-col items-center gap-1" ref={menuRef}>
              {menuOpen && (
                <div
                  role="menu"
                  className="absolute bottom-0 left-full z-50 ml-3 w-[min(18.5rem,calc(100vw-6rem))] overflow-hidden rounded-2xl border border-line bg-bg-raised text-ink shadow-pop animate-pop"
                >
                  {/* Who is signed in; for a guest this is the way to sign in. */}
                  <button
                    role="menuitem"
                    onClick={() => choose(verified ? () => setActive("profile") : () => onSignOut?.())}
                    className="flex w-full items-center gap-3 border-b border-line px-4 py-3.5 text-left transition-colors hover:bg-bg-sunken"
                  >
                    <Avatar name={user?.name || "Guest"} src={user?.avatarUrl} size={42} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[14px] font-semibold text-ink">{user?.name || "Guest"}</span>
                      <span className="block truncate text-xs text-ink-3">
                        {verified ? (email || "View your profile") : "Browsing as guest"}
                      </span>
                    </span>
                  </button>

                  {verified && (
                    <div className="p-1.5">
                      <MenuItem icon="person" label="Profile" onClick={() => choose(() => setActive("profile"))} />
                    </div>
                  )}

                  <div className="px-4 pb-3 pt-2">
                    <p className="mb-2 text-2xs font-semibold uppercase tracking-wide text-ink-3">Theme</p>
                    <div className="grid grid-cols-3 gap-1 rounded-xl bg-bg-sunken p-1" role="radiogroup" aria-label="Theme">
                      {THEMES.map((t) => {
                        const on = themeMode === t.key;
                        return (
                          <button
                            key={t.key}
                            role="radio"
                            aria-checked={on}
                            onClick={() => onThemeChange?.(t.key)}
                            className={cx(
                              "flex flex-col items-center gap-1 rounded-lg py-2 text-[11.5px] font-semibold transition-colors",
                              on ? "bg-bg-raised text-ink shadow-sm ring-1 ring-line" : "text-ink-2 hover:text-ink"
                            )}
                          >
                            <Icon name={t.icon} size={17} className={on ? "text-accent" : undefined} />
                            {t.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="border-t border-line p-1.5">
                    <MenuItem icon="settings" label="Settings" onClick={() => choose(() => setActive("settings"))} />
                    <MenuItem icon="help" label="Support" onClick={() => choose(() => onSupport?.())} />
                    {verified && <MenuItem icon="logout" label="Sign out" danger onClick={() => choose(() => onSignOut?.())} />}
                  </div>

                  {!verified && (
                    <div className="px-3 pb-3">
                      <button
                        role="menuitem"
                        onClick={() => choose(() => onSignOut?.())}
                        className="h-10 w-full rounded-full bg-accent text-[13px] font-semibold text-accent-ink transition-colors hover:bg-accent-press"
                      >
                        Sign in
                      </button>
                    </div>
                  )}
                </div>
              )}

              {rows(BOTTOM)}

              <button
                type="button"
                onClick={() => { setHint(null); setMenuOpen((v) => !v); }}
                aria-haspopup="menu"
                aria-expanded={menuOpen}
                aria-label={user?.name || "Account"}
                data-rail-label={user?.name || "Account"}
                className="orbit-sidebar-control"
              >
                <span className="relative grid h-7 w-7 place-items-center rounded-full ring-1 ring-c-violet/50">
                  <Avatar name={user?.name || "Guest"} src={user?.avatarUrl} size={26} />
                  {verified && (
                    <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-c-green ring-2 ring-bg-raised" />
                  )}
                </span>
              </button>
            </div>
          </div>
        </nav>
      </div>
      {hint && !menuOpen && (
        <span className="orbit-sidebar-tip" style={{ top: hint.top }} aria-hidden="true">{hint.label}</span>
      )}
    </aside>
  );
}
