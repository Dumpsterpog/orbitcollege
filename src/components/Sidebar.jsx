import { useState, useRef, useEffect } from "react";
import { BetaTag } from "./Common.jsx";
import { CATEGORIES } from "../data/constants.js";
import {
  BookmarkSimple, Bell, Coffee, Compass, Fire, Gear, House, UsersThree,
} from "@phosphor-icons/react";
import { Icon, Avatar, cx } from "./ui/Primitives.jsx";

// The rail is partiful.com's side nav, value for value (read from its CSS):
//  - 72px wide, 12px 9px padding, growing to 200px while you point at it
//  - a logo, then the items centred in the space between, then a divider and
//    the bottom items; 24px under the logo, 40px between those sections
//  - items are 54x54 (12px padding, 28px icon, 8px gap, 4px radius, 1px
//    transparent border), 12px apart; icon and label sit at 60% and brighten on
//    hover; the open item's icon is filled
//  - collapsed: no backgrounds at all. open: hover gets a 5% tint, the current
//    item a 5% tint with a 10% border; labels are 16px / 600
// What the items are, and what they do, is ours and unchanged.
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

// While the rail is open (data-expanded on the panel) labels appear and the
// tints come in; while it is collapsed only the icons show.
function Row({ id, icon, label, active, onClick, badge, avatar, title }) {
  const Glyph = RAIL_ICONS[id];
  return (
    <button
      onClick={onClick}
      aria-current={active ? "page" : undefined}
      aria-label={title || label}
      className={cx(
        "group/item flex h-[54px] w-full shrink-0 items-center gap-2 rounded-[4px] border-[1px] border-transparent p-3 text-left",
        "transition-[background-color,border-color] duration-150",
        "group-data-[expanded]/rail:hover:bg-white/5",
        active && "group-data-[expanded]/rail:border-white/10 group-data-[expanded]/rail:bg-white/5"
      )}
    >
      <span className="relative grid h-7 w-7 shrink-0 place-items-center">
        <span className={cx(
          "grid place-items-center text-white transition-opacity duration-150 group-hover/item:opacity-100",
          active ? "opacity-100" : "opacity-60"
        )}>
          {avatar || (Glyph
            ? <Glyph size={28} weight={active ? "fill" : "regular"} aria-hidden="true" />
            : <Icon name={icon} size={24} />)}
        </span>
        {badge > 0 && (
          <span className="absolute -right-[6px] -top-[6px] grid h-5 min-w-[20px] place-items-center rounded-full bg-c-red px-1 text-[10.5px] font-bold tabular-nums leading-none text-white">
            {badge > 99 ? "99+" : badge}
          </span>
        )}
      </span>
      <span className={cx(
        "pointer-events-none min-w-0 flex-1 truncate whitespace-nowrap text-[16px] font-semibold text-white opacity-0 transition-opacity duration-150",
        "group-data-[expanded]/rail:pointer-events-auto group-data-[expanded]/rail:group-hover/item:opacity-100",
        active ? "group-data-[expanded]/rail:opacity-100" : "group-data-[expanded]/rail:opacity-60"
      )}>
        {label}
      </span>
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
  const [hover, setHover] = useState(false);
  const [focus, setFocus] = useState(false);
  const menuRef = useRef(null);
  // Open only while the pointer is over the rail, as on the reference. Keyboard
  // focus opens it too, but a mouse click (and an open account menu) does not hold it open.
  const expanded = hover || focus;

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
    // The outer box keeps the 72px the page layout expects; the inner panel is
    // what grows, floating over the page. `floating` (the explore page) gives
    // the rail no width of its own, so the page runs underneath it.
    <aside
      className={cx("relative z-30 hidden h-full shrink-0 lg:block", floating ? "lg:w-0" : "w-rail-sm")}
      aria-label="Main navigation"
    >
      <div
        data-expanded={expanded || undefined}
        onMouseEnter={() => setHover(true)}
        onMouseLeave={() => setHover(false)}
        onFocus={(e) => { if (e.target.matches(":focus-visible")) setFocus(true); }}
        onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setFocus(false); }}
        className="group/rail absolute inset-y-0 left-0 flex w-[72px] flex-col px-[9px] py-3 backdrop-blur-[50px] transition-[width] duration-150 ease-out data-[expanded]:w-[200px]"
        // See-through at the top, solid at the bottom, as on the reference.
        style={{ backgroundImage: "linear-gradient(180deg, rgba(0, 0, 0, .4), rgba(0, 0, 0, .6) 60%, #000 90%)" }}
      >
        {/* Logo; the name fades in beside it once the rail opens. */}
        <button
          onClick={() => setActive("home")}
          className="m-[11px] flex shrink-0 items-center gap-2 self-start overflow-hidden text-left"
          aria-label="Orbit home"
        >
          <img src="/orbitcollege.png" alt="" width={32} height={32} className="h-8 w-8 shrink-0 rounded-lg object-contain" />
          <span className="flex items-center gap-1.5 whitespace-nowrap opacity-0 transition-opacity duration-150 group-data-[expanded]/rail:opacity-100">
            <span className="text-[19px] font-bold leading-none tracking-[-0.02em] text-white">Orbit</span>
            <BetaTag />
          </span>
        </button>

        <nav className="mt-6 flex min-h-0 flex-1 flex-col gap-10">
          {/* Main items, centred in the space between the logo and the bottom. */}
          <div className="no-scrollbar flex min-h-0 flex-1 flex-col overflow-y-auto overflow-x-hidden">
            {/* my-auto centres the list when there is room and lets it start at the top
                (and scroll) when there is not; justify-center would clip the top rows. */}
            <div className="my-auto flex flex-col gap-3">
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
          </div>

          {/* Divider, then the bottom items. */}
          <div className="flex shrink-0 flex-col">
            <div className="mb-3 h-px shrink-0 bg-white/10" />
            <div className="relative flex flex-col gap-3" ref={menuRef}>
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
                onClick={() => setMenuOpen((v) => !v)}
                aria-haspopup="menu"
                aria-expanded={menuOpen}
                aria-label={user?.name || "Account"}
                className={cx(
                  "group/item flex h-[54px] w-full shrink-0 items-center gap-2 rounded-[4px] border-[1px] border-transparent p-3 text-left",
                  "transition-[background-color,border-color] duration-150",
                  "group-data-[expanded]/rail:hover:bg-white/5",
                  menuOpen && "group-data-[expanded]/rail:border-white/10 group-data-[expanded]/rail:bg-white/5"
                )}
              >
                <span className="relative grid h-7 w-7 shrink-0 place-items-center">
                  <Avatar name={user?.name || "Guest"} src={user?.avatarUrl} size={28} />
                  {verified && (
                    <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-c-green ring-2 ring-bg-raised" />
                  )}
                </span>
                <span className="pointer-events-none min-w-0 flex-1 truncate whitespace-nowrap text-[16px] font-semibold text-white opacity-0 transition-opacity duration-150 group-data-[expanded]/rail:pointer-events-auto group-data-[expanded]/rail:opacity-100">
                  {user?.name || "Guest"}
                </span>
              </button>
            </div>
          </div>
        </nav>
      </div>
    </aside>
  );
}
