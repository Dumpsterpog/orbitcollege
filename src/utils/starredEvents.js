import { useSyncExternalStore } from "react";

// Events the user has starred. Kept in this browser only (localStorage), so it
// needs no sign-in and touches no backend. Each entry is a small snapshot, so
// sample cards, which are not in the database, can be starred too.

const KEY = "orbit.starredEvents";
const listeners = new Set();
let cache = null;

function read() {
  if (cache) return cache;
  try {
    const parsed = JSON.parse(localStorage.getItem(KEY) || "[]");
    cache = Array.isArray(parsed) ? parsed : [];
  } catch {
    cache = [];
  }
  return cache;
}

function write(list) {
  cache = list;
  try { localStorage.setItem(KEY, JSON.stringify(list)); } catch { /* storage full or blocked */ }
  listeners.forEach((fn) => fn());
}

if (typeof window !== "undefined") {
  // Another tab changed the list.
  window.addEventListener("storage", (e) => {
    if (e.key === KEY) { cache = null; listeners.forEach((fn) => fn()); }
  });
}

function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function snapshotOf(event) {
  return {
    id: event.id,
    title: event.title,
    when: event.sample ? event.when : null,
    where: event.where || "",
    desc: event.desc || "",
    image: event.image || event.imageUrl || null,
    sample: !!event.sample,
    startsAt: event.startsAt ? new Date(event.startsAt).toISOString() : null,
  };
}

export function toggleStar(event) {
  const list = read();
  write(list.some((e) => e.id === event.id)
    ? list.filter((e) => e.id !== event.id)
    : [...list, snapshotOf(event)]);
}

export function useStarredEvents() {
  const list = useSyncExternalStore(subscribe, read, () => []);
  return {
    // Dates come back from JSON as strings.
    starred: list.map((e) => ({ ...e, startsAt: e.startsAt ? new Date(e.startsAt) : null })),
    isStarred: (id) => list.some((e) => e.id === id),
    toggleStar,
  };
}
