"use client";

import { useSyncExternalStore } from "react";

// Premium's own per-device preferences: animation level, which notifications
// to show, session reminders, and which notifications have been seen.
//
// Stored in localStorage (this device only; the Settings page says so) and read
// through useSyncExternalStore with a server snapshot, so the server and the
// hydrating client render the same defaults and switch to the saved values
// right after: no hydration mismatch (CLAUDE.md, #418).

export type PremiumPrefs = {
  motion: "full" | "reduced";
  notifyLive: boolean;
  notifyStreak: boolean;
  reminders: string[]; // live session ids
  seen: string[]; // notification ids already opened
};

const KEY = "xyz.premium.v1";
export const PREF_DEFAULTS: PremiumPrefs = { motion: "full", notifyLive: true, notifyStreak: true, reminders: [], seen: [] };

let current: PremiumPrefs | null = null;
const listeners = new Set<() => void>();

function sanitize(raw: unknown): PremiumPrefs {
  const r = (raw && typeof raw === "object" ? raw : {}) as Partial<PremiumPrefs>;
  const ids = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string").slice(-50) : []);
  return {
    motion: r.motion === "reduced" ? "reduced" : "full",
    notifyLive: r.notifyLive !== false,
    notifyStreak: r.notifyStreak !== false,
    reminders: ids(r.reminders),
    seen: ids(r.seen),
  };
}

function load(): PremiumPrefs {
  if (current) return current;
  try {
    current = sanitize(JSON.parse(localStorage.getItem(KEY) || "{}"));
  } catch {
    current = { ...PREF_DEFAULTS };
  }
  return current;
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      current = null;
      cb();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

export function usePremiumPrefs(): PremiumPrefs {
  return useSyncExternalStore(subscribe, load, () => PREF_DEFAULTS);
}

export function setPremiumPrefs(patch: Partial<PremiumPrefs> | ((p: PremiumPrefs) => Partial<PremiumPrefs>)) {
  const prev = load();
  current = sanitize({ ...prev, ...(typeof patch === "function" ? patch(prev) : patch) });
  try {
    localStorage.setItem(KEY, JSON.stringify(current));
  } catch {
    /* storage blocked: the change still applies for this visit */
  }
  listeners.forEach((l) => l());
}
