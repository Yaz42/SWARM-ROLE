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
  watchlist: string[]; // coin symbols on the ticker, in order (max 4)
  hidden: string[]; // dashboard cards the member switched off
};

/** Coins the shared ticker carries (api/ticker COINS). */
export const WATCHABLE = ["BTC", "ETH", "SOL", "SUI", "HYPE", "BNB", "XRP", "DOGE", "AVAX", "LINK"] as const;
export const WATCH_MAX = 4;

/** Dashboard cards a member can show or hide (Customize). */
export const CARDS = [
  { id: "learn", label: "Continue Learning" },
  { id: "live", label: "Next Live Session" },
  { id: "alpha", label: "Alpha & Research" },
  { id: "desk", label: "Airdrop Desk" },
  { id: "pulse", label: "Market Pulse" },
  { id: "goal", label: "Today's Goal" },
  { id: "week", label: "Your Week" },
  { id: "events", label: "Upcoming Events" },
] as const;
export type CardId = (typeof CARDS)[number]["id"];

const KEY = "xyz.premium.v1";
export const PREF_DEFAULTS: PremiumPrefs = {
  motion: "full",
  notifyLive: true,
  notifyStreak: true,
  reminders: [],
  seen: [],
  watchlist: ["BTC", "ETH", "SOL"],
  hidden: [],
};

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
    watchlist: (() => {
      const w = Array.isArray(r.watchlist) ? r.watchlist.filter((x): x is string => (WATCHABLE as readonly string[]).includes(x as string)) : [];
      const uniq = [...new Set(w)].slice(0, WATCH_MAX);
      return uniq.length ? uniq : [...PREF_DEFAULTS.watchlist];
    })(),
    hidden: Array.isArray(r.hidden) ? r.hidden.filter((x): x is string => CARDS.some((c) => c.id === x)) : [],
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
