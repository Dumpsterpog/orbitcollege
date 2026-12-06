import { useSyncExternalStore } from "react";
import { arrayRemove, arrayUnion, doc, setDoc } from "firebase/firestore";
import { db, firebaseReady } from "../lib/firebase.js";
import { fetchProfile, onAuthChange } from "../lib/authService.js";

// Events the user has starred, as a list of event ids.
//
// Signed in: stored on the profile as `starredEventIds`, so stars follow the
// account across devices. The profile update rule already allows this field
// (only the privileged keys are locked), so no rules change was needed.
// Guest: kept in this browser (localStorage). Stars made as a guest are moved
// onto the account the first time they sign in, then cleared from the browser.

const KEY = "orbit.starredEvents";
const listeners = new Set();
let ids = null;
let uid = null;
let watching = false;

const emit = () => listeners.forEach((fn) => fn());

// Older builds stored snapshots ({ id, title, sample, ... }); keep just real ids.
function readLocal() {
  try {
    const parsed = JSON.parse(localStorage.getItem(KEY) || "[]");
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((e) => e && !(typeof e === "object" && e.sample))
      .map((e) => (typeof e === "object" ? e.id : e))
      .filter((id) => typeof id === "string" && id);
  } catch {
    return [];
  }
}

function writeLocal(list) {
  try {
    if (list.length) localStorage.setItem(KEY, JSON.stringify(list));
    else localStorage.removeItem(KEY);
  } catch { /* storage full or blocked */ }
}

function set(list) {
  ids = list;
  emit();
}

async function loadAccount(nextUid) {
  const local = readLocal();
  let remote = [];
  try {
    remote = (await fetchProfile(nextUid))?.starredEventIds || [];
  } catch (err) {
    console.error("[orbit] couldn't load starred events:", err);
  }
  if (uid !== nextUid) return; // signed out or switched while loading
  const merged = [...new Set([...remote, ...local])];
  set(merged);
  if (local.length && merged.length !== remote.length) {
    try {
      await setDoc(doc(db, "profiles", nextUid), { starredEventIds: arrayUnion(...local) }, { merge: true });
    } catch (err) {
      console.error("[orbit] couldn't save starred events:", err);
      return; // keep the local copy so nothing is lost
    }
  }
  writeLocal([]);
}

function watch() {
  if (watching || typeof window === "undefined") return;
  watching = true;
  window.addEventListener("storage", (e) => {
    if (e.key === KEY && !uid) set(readLocal());
  });
  onAuthChange((user) => {
    const next = user?.uid || null;
    if (next === uid) return;
    uid = next;
    if (uid && firebaseReady) loadAccount(uid);
    else set(readLocal());
  });
}

function read() {
  if (ids === null) ids = readLocal();
  return ids;
}

function subscribe(fn) {
  watch();
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function toggleStar(event) {
  const id = event?.id;
  if (!id) return;
  const before = read();
  const on = before.includes(id);
  const after = on ? before.filter((x) => x !== id) : [...before, id];
  set(after);

  if (!uid || !firebaseReady) {
    writeLocal(after);
    return;
  }
  const owner = uid;
  setDoc(doc(db, "profiles", owner), { starredEventIds: on ? arrayRemove(id) : arrayUnion(id) }, { merge: true })
    .catch((err) => {
      console.error("[orbit] couldn't update starred events:", err);
      if (uid === owner) set(before); // put the star back the way it was
    });
}

const EMPTY = [];

export function useStarredEvents() {
  const list = useSyncExternalStore(subscribe, read, () => EMPTY);
  return {
    starredIds: list,
    isStarred: (id) => list.includes(id),
    toggleStar,
  };
}
