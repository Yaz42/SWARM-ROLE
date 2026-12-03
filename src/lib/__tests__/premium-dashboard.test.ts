import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import {
  weekDays,
  weekDots,
  pickContinue,
  formatIst,
  dateTile,
  canOpenPremium,
} from "@modules/premium/lib/overview-shared";
import { premiumHref, PREMIUM_JOIN_URL, navLinks } from "@shared/utils/site";
import { isBottomHidden } from "@/lib/bottom-nav";

const read = (p: string) => readFileSync(resolve(__dirname, "../../..", p), "utf8");

describe("who can open /premium", () => {
  it("Premium members and Super Admins only", () => {
    expect(canOpenPremium({ membership: "Premium" })).toBe(true);
    expect(canOpenPremium({ membership: "Free", isSuperAdmin: true })).toBe(true);
    expect(canOpenPremium({ membership: "Free" })).toBe(false);
    expect(canOpenPremium({ membership: "Free", isSuperAdmin: false })).toBe(false);
    expect(canOpenPremium(null)).toBe(false);
  });

  it("the layout and the page both 404 a non-member on the server, before rendering", () => {
    for (const f of ["src/app/premium/layout.tsx", "src/app/premium/page.tsx"]) {
      const src = read(f);
      expect(src).toMatch(/canOpenPremium\(/);
      expect(src).toMatch(/notFound\(\)/);
      expect(src).not.toMatch(/^"use client"/m);
    }
  });

  it("nothing premium-specific is sent before the check: metadata is gated, loading is the generic skeleton", () => {
    const layout = read("src/app/premium/layout.tsx");
    expect(layout).toMatch(/export async function generateMetadata[\s\S]*?if \(!canOpenPremium\(await getSessionUser\(\)\)\) return \{\};/);
    expect(layout).not.toMatch(/export const metadata/);
    const loading = read("src/app/premium/loading.tsx");
    expect(loading).toMatch(/<RouteSkeleton \/>/);
    expect(loading).not.toMatch(/pm-|Premium"/);
  });

  it("is kept out of search engines and the sitemap", () => {
    expect(read("src/app/premium/layout.tsx")).toMatch(/index:\s*false/);
    expect(read("src/app/sitemap.ts")).not.toMatch(/\/premium/);
  });

  it("is never cached: personal data per request", () => {
    expect(read("src/app/premium/page.tsx")).toMatch(/dynamic = "force-dynamic"/);
  });

  it("hides the site bottom bar, the dashboard has its own navigation", () => {
    expect(isBottomHidden("/premium")).toBe(true);
  });
});

describe("Premium links never send a non-member to a 404", () => {
  it("members go to the dashboard, everyone else to the join chat", () => {
    expect(premiumHref("Premium")).toBe("/premium");
    expect(premiumHref("Free")).toBe(PREMIUM_JOIN_URL);
    expect(premiumHref(undefined)).toBe(PREMIUM_JOIN_URL);
    expect(PREMIUM_JOIN_URL).toMatch(/^https:\/\/t\.me\//);
  });

  it("no upgrade CTA links to /premium directly", () => {
    for (const f of [
      "src/modules/ai/components/XyzAiWidget.tsx",
      "src/modules/journal/components/PremiumGate.tsx",
      "src/modules/journal/components/ChallengesPanel.tsx",
      "src/modules/settings/components/SettingsClient.tsx",
      "src/modules/premium/components/PremiumLock.tsx",
      "src/app/about/page.tsx",
    ]) {
      expect(read(f), f).not.toMatch(/href="\/premium"/);
      expect(read(f), f).toMatch(/PREMIUM_JOIN_URL/);
    }
  });

  it("the nav still lists Premium, and the navbar and footer resolve it per visitor", () => {
    expect(navLinks.some((l) => l.href === "/premium")).toBe(true);
    expect(read("src/shared/components/Navbar.tsx").match(/premiumHref\(user\?\.membership\)/g)?.length).toBe(2);
    expect(read("src/shared/components/Footer.tsx")).toMatch(/l\.href === "\/premium" \? PREMIUM_JOIN_URL/);
  });
});

describe("streak week", () => {
  it("Monday-first days of the current UTC week", () => {
    // 2026-12-03 is a Thursday.
    expect(weekDays("2026-12-03")).toEqual([
      "2026-11-30", "2026-12-01", "2026-12-02", "2026-12-03", "2026-12-04", "2026-12-05", "2026-12-06",
    ]);
    expect(weekDays("2026-12-06")[0]).toBe("2026-11-30"); // Sunday belongs to the same week
  });

  it("marks done, missed, today and future days", () => {
    const dots = weekDots(new Set(["2026-11-30", "2026-12-02"]), "2026-12-03");
    expect(dots).toEqual(["done", "missed", "done", "today", "todo", "todo", "todo"]);
    expect(weekDots(new Set(["2026-12-03"]), "2026-12-03")[3]).toBe("done");
  });
});

describe("continue learning", () => {
  const catalog = [
    { slug: "basics", title: "Crypto Basics", modules: [{ id: "a1", slug: "one", title: "One", minutes: 5 }, { id: "a2", slug: "two", title: "Two", minutes: 6 }] },
    { slug: "perps", title: "Perp Trading", modules: [{ id: "b1", slug: "intro", title: "Intro", minutes: 5 }, { id: "b2", slug: "risk", title: "Risk", minutes: 8 }, { id: "b3", slug: "size", title: "Sizing", minutes: 7 }] },
  ];

  it("a new member starts at the first lesson", () => {
    expect(pickContinue(catalog, new Map())).toMatchObject({ categoryTitle: "Crypto Basics", moduleTitle: "One", index: 1, count: 2, percent: 0, href: "/academy/learn/basics/one" });
  });

  it("resumes the path touched most recently, not the first one", () => {
    const done = new Map([["a1", 100], ["b1", 500]]);
    expect(pickContinue(catalog, done)).toMatchObject({ categoryTitle: "Perp Trading", moduleTitle: "Risk", index: 2, count: 3, percent: 33 });
  });

  it("moves on when that path is finished, and returns null when everything is", () => {
    expect(pickContinue(catalog, new Map([["b1", 1], ["b2", 2], ["b3", 3]]))?.categoryTitle).toBe("Crypto Basics");
    const all = new Map(["a1", "a2", "b1", "b2", "b3"].map((id, i) => [id, i + 1] as [string, number]));
    expect(pickContinue(catalog, all)).toBeNull();
    expect(pickContinue([], new Map())).toBeNull();
  });
});

describe("session dates are pinned to India time", () => {
  it("formats in IST regardless of the server's zone", () => {
    // 14:30 UTC = 20:00 IST
    expect(formatIst("2026-12-05T14:30:00.000Z")).toBe("Dec 05, 8:00 PM IST");
    expect(dateTile("2026-12-05T14:30:00.000Z")).toEqual({ month: "DEC", day: "05" });
    // 20:00 UTC on the 5th is already the 6th in India
    expect(dateTile("2026-12-05T20:00:00.000Z").day).toBe("06");
  });
});

describe("premium dashboard shows only real data", () => {
  const ui = read("src/modules/premium/components/PremiumDashboard.tsx");
  it("contains none of the reference's sample numbers", () => {
    for (const fake of ["Aarav", "103,420", "2,480", "18 attending", "Lesson 7 of 12", "12 Days", "+320"]) {
      expect(ui, fake).not.toContain(fake);
    }
  });
  it("renders the reader's hour only after hydration", () => {
    expect(ui).toMatch(/useHydrated\(\)/);
    expect(ui).toMatch(/if \(hydrated\)/);
  });
});
