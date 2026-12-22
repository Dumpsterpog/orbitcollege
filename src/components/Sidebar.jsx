import { useEffect, useRef, useState } from "react";
import {
  Coffee, Compass, GearSix, House, MagnifyingGlass, Monitor, Moon, SignIn, SignOut, Sun, User, UsersThree, Question,
} from "@phosphor-icons/react";
import { Avatar, cx } from "./ui/Primitives.jsx";
import { ClubMark } from "./orbit/ClubCard.jsx";

// The floating rail. It sits over the page on every screen, a rounded glass
// strip 12px in from the edge, icons only until the pointer (or keyboard
// focus) is on it; then it opens to 236px with labels, over the page rather
// than pushing it. On phones the dock at the bottom takes its place.

const MAIN = [
  { key: "home", label: "Home", Icon: House },
  { key: "events", label: "Explore MUJ", Icon: Compass, badgeKey: "events" },
  { key: "communities", label: "Clubs", Icon: UsersThree },
  { key: "tea", label: "Local Tea", Icon: Coffee, action: "tea" },
];

const THEMES = [
  { key: "system", label: "System", Icon: Monitor },
  { key: "light", label: "Light", Icon: Sun },
  { key: "dark", label: "Dark", Icon: Moon },
];

function Item({ label, Icon, active, onClick, badge, children, title }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={active ? "page" : undefined}
      aria-label={title || label}
      title={title || label}
      className={cx(
        "group/item relative flex h-12 w-full shrink-0 items-center gap-3 rounded-2xl px-3 text-left",
        "transition-[background-color,color] duration-200",
        active ? "bg-solid text-solid-ink" : "text-ink-2 hover:bg-ink/[0.06] hover:text-ink"
      )}
    >
      <span className="relative grid h-6 w-6 shrink-0 place-items-center">
        {children || <Icon size={23} weight={active ? "fill" : "regular"} />}
        {badge > 0 && (
          <span className="absolute -right-2 -top-1.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-accent px-1 text-[10px] font-bold leading-none text-white ring-2 ring-bg-raised tabular">
            {badge > 99 ? "99+" : badge}
          </span>
        )}
      </span>
      <span className="min-w-0 flex-1 truncate whitespace-nowrap text-[14.5px] font-semibold opacity-0 transition-opacity duration-200 group-data-[open]/rail:opacity-100">
        {label}
      </span>
    </button>
  );
}

function MenuRow({ Icon, label, onClick, danger }) {
  return (
    <button type="button" role="menuitem" onClick={onClick}
      className={cx("flex h-11 w-full items-center gap-3 rounded-2xl px-3 text-left text-[13.5px] font-medium transition-colors hover:bg-bg-sunken",
        danger ? "text-danger" : "text-ink")}>
      <Icon size={18} className={danger ? "text-danger" : "text-ink-2"} />
      {label}
    </button>
  );
}

export function Sidebar({
  active, setActive, onTeaClick, onSearchClick,
  verified, user, joinedCommunities = [], onOpenCommunity, onSupport, onSignOut,
  badges = {}, themeMode = "system", onThemeChange, email,
}) {
  const [hover, setHover] = useState(false);
  const [focus, setFocus] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);
  const open = hover || focus || menuOpen;

  useEffect(() => {
    if (!menuOpen) return undefined;
    const away = (e) => { if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false); };
    const esc = (e) => { if (e.key === "Escape") setMenuOpen(false); };
    document.addEventListener("mousedown", away);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("mousedown", away); document.removeEventListener("keydown", esc); };
  }, [menuOpen]);

  const go = (item) => {
    if (item.action === "tea") return onTeaClick?.();
    if (item.action === "search") return onSearchClick?.();
    return setActive(item.key);
  };
  const choose = (fn) => { setMenuOpen(false); fn?.(); };
  const themeIndex = Math.max(0, THEMES.findIndex((t) => t.key === themeMode));
  const theme = THEMES[themeIndex];
  const nextTheme = THEMES[(themeIndex + 1) % THEMES.length];
  const name = user?.name || "Guest";

  return (
    <aside className="hidden lg:block" aria-label="Main navigation">
      <div
        data-open={open || undefined}
        onMouseEnter={() => setHover(true)}
        onMouseLeave={() => setHover(false)}
        onFocus={(e) => { if (e.target.matches(":focus-visible")) setFocus(true); }}
        onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setFocus(false); }}
        className={cx(
          "group/rail glass fixed bottom-3 left-3 top-3 z-40 flex w-[72px] flex-col rounded-[26px] p-3",
          "transition-[width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] data-[open]:w-[236px]"
        )}
      >
        <button type="button" onClick={() => setActive("home")} aria-label="Orbit home"
          className="flex h-12 shrink-0 items-center gap-3 rounded-2xl px-2">
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-[10px] bg-[#141416] ring-1 ring-white/10">
            <img src="/orbitcollege.png" alt="" width={24} height={24} className="h-6 w-6 object-contain" />
          </span>
          <span className="whitespace-nowrap font-display text-[21px] font-bold tracking-[-0.03em] text-ink opacity-0 transition-opacity duration-200 group-data-[open]/rail:opacity-100">
            orbit<span className="text-accent">.</span>
          </span>
        </button>

        <button
          type="button"
          onClick={onSearchClick}
          title="Search Orbit ( / )"
          className="mt-4 flex h-12 shrink-0 items-center gap-3 rounded-2xl bg-accent px-3 text-white transition-[background-color,transform] duration-200 hover:bg-accent-press active:scale-[0.97]"
          aria-label="Search Orbit"
        >
          <MagnifyingGlass size={23} weight="bold" className="shrink-0" />
          <span className="flex flex-1 items-center justify-between whitespace-nowrap text-[14.5px] font-bold opacity-0 transition-opacity duration-200 group-data-[open]/rail:opacity-100">
            Search
            <kbd className="grid h-6 min-w-6 place-items-center rounded-md bg-white/20 px-1.5 font-sans text-[11px] font-bold">/</kbd>
          </span>
        </button>

        <nav className="no-scrollbar mt-4 flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto overflow-x-hidden">
          {MAIN.map((item) => (
            <Item key={item.key} label={item.label} Icon={item.Icon} active={active === item.key} badge={badges[item.badgeKey]} onClick={() => go(item)} />
          ))}

          {joinedCommunities.length > 0 && (
            <>
              <span className="mx-3 my-3 h-px shrink-0 bg-line" />
              {joinedCommunities.slice(0, 5).map((c) => (
                <Item key={c.id} label={(c.name || "").split(" — ")[0]} onClick={() => onOpenCommunity?.(c)}>
                  <ClubMark club={c} size={26} className="rounded-lg text-[12px]" />
                </Item>
              ))}
            </>
          )}
        </nav>

        <div className="relative mt-2 flex shrink-0 flex-col gap-1" ref={menuRef}>
          <Item
            label={`Theme: ${theme.label}`}
            title={`Theme: ${theme.label}. Switch to ${nextTheme.label}`}
            Icon={theme.Icon}
            onClick={(event) => onThemeChange?.(nextTheme.key, event.currentTarget)}
          />
          <Item label="Settings" Icon={GearSix} active={active === "settings"} onClick={() => setActive("settings")} />

          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            aria-label={name}
            className={cx(
              "flex h-12 w-full items-center gap-3 rounded-2xl px-2.5 text-left transition-colors",
              menuOpen ? "bg-ink/[0.06]" : "hover:bg-ink/[0.06]"
            )}
          >
            <span className="relative shrink-0">
              <Avatar name={name} src={user?.avatarUrl} size={28} />
              {verified && <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-c-green ring-2 ring-bg-raised" />}
            </span>
            <span className="min-w-0 flex-1 opacity-0 transition-opacity duration-200 group-data-[open]/rail:opacity-100">
              <span className="block truncate text-[13.5px] font-semibold text-ink">{name}</span>
              <span className="block truncate text-[11.5px] text-ink-3">{verified ? (email || "Signed in") : "Browsing as guest"}</span>
            </span>
          </button>

          {menuOpen && (
            <div role="menu" className="absolute bottom-0 left-[calc(100%+14px)] z-50 w-64 overflow-hidden rounded-3xl bg-bg-raised p-1.5 text-ink shadow-pop animate-pop">
              <div className="flex items-center gap-3 px-3 py-3">
                <Avatar name={name} src={user?.avatarUrl} size={40} />
                <span className="min-w-0">
                  <span className="block truncate text-[14px] font-semibold">{name}</span>
                  <span className="block truncate text-xs text-ink-3">{verified ? email : "Not signed in"}</span>
                </span>
              </div>
              <div className="mx-2 h-px bg-line" />
              <div className="py-1">
                {verified && <MenuRow Icon={User} label="Your profile" onClick={() => choose(() => setActive("profile"))} />}
                <MenuRow Icon={GearSix} label="Settings" onClick={() => choose(() => setActive("settings"))} />
                <MenuRow Icon={Question} label="Help" onClick={() => choose(onSupport)} />
              </div>
              <div className="mx-2 h-px bg-line" />
              <div className="pt-1">
                {verified
                  ? <MenuRow Icon={SignOut} label="Sign out" danger onClick={() => choose(onSignOut)} />
                  : <MenuRow Icon={SignIn} label="Sign in or create account" onClick={() => choose(onSignOut)} />}
              </div>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
