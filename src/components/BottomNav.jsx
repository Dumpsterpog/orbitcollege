import { Compass, GearSix, House, MagnifyingGlass, UsersThree } from "@phosphor-icons/react";
import { Avatar, cx } from "./ui/Primitives.jsx";
import { OrbitMark, Wordmark } from "./orbit/Brand.jsx";

// Phones: a slim bar at the top and a floating dock at the bottom, the dock
// being the phone's version of the floating rail.

const TABS = [
  { key: "home", label: "Home", Icon: House },
  { key: "events", label: "Explore", Icon: Compass },
  { key: "search", label: "Search", Icon: MagnifyingGlass, create: true },
  { key: "communities", label: "Clubs", Icon: UsersThree },
  { key: "profile", label: "Profile" },
];

export function MobileTopBar({ onHome, onSettings }) {
  return (
    <header className="glass fixed inset-x-3 top-3 z-40 flex h-14 items-center justify-between rounded-[22px] pl-2.5 pr-1.5 lg:hidden"
      style={{ top: "max(12px, env(safe-area-inset-top))" }}>
      <button type="button" onClick={onHome} className="flex items-center gap-2" aria-label="Orbit home">
        <OrbitMark size={32} />
        <Wordmark size={20} />
      </button>
      <button type="button" onClick={onSettings} aria-label="Settings"
        className="grid h-11 w-11 place-items-center rounded-full text-ink transition-colors hover:bg-ink/[0.06]">
        <GearSix size={22} weight="bold" />
      </button>
    </header>
  );
}

export function BottomNav({ active, setActive, onSearchClick, user }) {
  return (
    <nav
      className="glass fixed inset-x-3 z-40 flex h-16 items-center justify-around rounded-[26px] px-1.5 lg:hidden"
      style={{ bottom: "max(12px, env(safe-area-inset-bottom))" }}
      aria-label="Main navigation"
    >
      {TABS.map((t) => {
        const on = active === t.key;
        if (t.create) {
          return (
            <button key={t.key} type="button" onClick={onSearchClick} aria-label={t.label}
              className="grid h-12 w-12 place-items-center rounded-2xl bg-accent text-white transition-transform active:scale-90">
              <MagnifyingGlass size={23} weight="bold" />
            </button>
          );
        }
        return (
          <button
            key={t.key}
            type="button"
            aria-label={t.label}
            aria-current={on ? "page" : undefined}
            onClick={() => setActive(t.key)}
            className={cx("flex h-12 w-14 flex-col items-center justify-center gap-0.5 rounded-2xl transition-[color,transform] active:scale-90",
              on ? "text-ink" : "text-ink-3")}
          >
            {t.Icon
              ? <t.Icon size={24} weight={on ? "fill" : "regular"} />
              : <Avatar name={user?.name || "Guest"} src={user?.avatarUrl} size={24} className={on ? "ring-2 ring-ink" : ""} />}
            <span className="text-[10px] font-semibold">{t.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
