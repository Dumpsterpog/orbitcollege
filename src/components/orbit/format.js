// Small, shared ways of saying when and how much. One place, so a card, the
// spotlight and the event page never word the same date two ways.

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const HOUR = 3600e3;
export const GRACE = 6 * HOUR; // an event still counts as on for a while after it starts

const startOfDay = (d) => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; };

export function daysFromToday(d) {
  if (!d) return null;
  return Math.round((startOfDay(d) - startOfDay(new Date())) / 86400e3);
}

export function timeText(d) {
  if (!d) return "";
  const h = d.getHours() % 12 || 12;
  const m = d.getMinutes() ? `:${String(d.getMinutes()).padStart(2, "0")}` : "";
  return `${h}${m} ${d.getHours() >= 12 ? "PM" : "AM"}`;
}

// "Tonight", "Tomorrow", "Fri", "12 Dec".
export function dayWord(d) {
  const n = daysFromToday(d);
  if (n == null) return "Date to be announced";
  if (n === 0) return d.getHours() >= 17 ? "Tonight" : "Today";
  if (n === 1) return "Tomorrow";
  if (n > 1 && n < 7) return DAYS[d.getDay()];
  return `${d.getDate()} ${MONTHS[d.getMonth()]}`;
}

export function whenLine(e) {
  const d = e?.startsAt;
  if (!d) return e?.when || "Date to be announced";
  return `${dayWord(d)} · ${timeText(d)}`;
}

export function dateBadge(d) {
  if (!d) return { top: "TBA", big: "?" };
  return { top: MONTHS[d.getMonth()].toUpperCase(), big: String(d.getDate()), day: DAYS[d.getDay()].toUpperCase() };
}

export function longDate(d) {
  if (!d) return "Date to be announced";
  return `${["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][d.getDay()]}, ${d.getDate()} ${MONTHS[d.getMonth()]}`;
}

export function priceText(e) {
  if (e?.price == null) return null;
  return e.price === 0 ? "Free" : `₹${Number(e.price).toLocaleString("en-IN")}`;
}

export function isPast(e, now = Date.now()) {
  return Boolean(e?.startsAt && e.startsAt.getTime() < now - GRACE);
}

export function isLive(e, now = Date.now()) {
  const t = e?.startsAt?.getTime();
  return Boolean(t && t <= now && t > now - 3 * HOUR);
}

export function spotsLeft(e) {
  if (!e?.capacity) return null;
  return Math.max(0, e.capacity - (e.going || 0));
}

export function fillRatio(e) {
  if (!e?.capacity) return 0;
  return Math.min(1, (e.going || 0) / e.capacity);
}

// "In 2d 4h", "In 3h 12m", "In 9m".
export function countdownParts(target, now = Date.now()) {
  const ms = Math.max(0, target - now);
  const d = Math.floor(ms / 86400e3);
  const h = Math.floor((ms % 86400e3) / HOUR);
  const m = Math.floor((ms % HOUR) / 60e3);
  const s = Math.floor((ms % 60e3) / 1000);
  return { d, h, m, s, done: ms === 0 };
}

export function compact(n) {
  if (n == null) return "";
  if (n >= 1000) return `${(n / 1000).toFixed(n >= 10000 ? 0 : 1).replace(/\.0$/, "")}k`;
  return String(n);
}

export function greeting(date = new Date()) {
  const h = date.getHours();
  if (h < 5) return "Up late";
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

export function sortByStart(list) {
  return [...list].sort((a, b) => (a.startsAt?.getTime() ?? Infinity) - (b.startsAt?.getTime() ?? Infinity));
}

export function cleanDesc(e) {
  return String(e?.desc || "").replace(/#[a-zA-Z][\w-]{1,20}/g, "").trim();
}

// Rows of the explore page and home, by what the event is.
export const VIBES = [
  { key: "music", label: "Music & nights", match: (e) => ["Music", "Movies & TV"].includes(e.category) },
  { key: "tech", label: "Tech & build", match: (e) => ["Coding & Projects", "Workshop"].includes(e.category) },
  { key: "social", label: "Meet people", match: (e) => ["Networking & Social", "Gaming", "Cooking"].includes(e.category) },
  { key: "sport", label: "Sport & fitness", match: (e) => ["Sports", "Fitness"].includes(e.category) },
  { key: "arts", label: "Arts & photo", match: (e) => ["Art & Design", "Photography"].includes(e.category) },
];
