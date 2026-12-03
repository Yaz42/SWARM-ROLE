import "server-only";
import { prisma } from "@/lib/prisma";
import { publicImageUrl } from "@/lib/utils";
import { getCatalog, loadConfig } from "@modules/academy/lib/store";
import { dayKey, levelFor } from "@modules/academy/lib/engine";
import { pickContinue, weekDays, weekDots, formatIst, dateTile, type ContinueLesson, type WeekDot } from "./overview-shared";

export type OverviewSession = {
  id: string;
  title: string;
  when: string; // "Dec 05, 8:00 PM IST"
  month: string;
  day: string;
  live: boolean;
  attending: number;
  href: string;
};

export type PremiumOverview = {
  user: { name: string; firstName: string; image: string | null; username: string | null };
  streak: { days: number; best: number; week: WeekDot[] };
  academy: { percent: number; done: number; total: number };
  xp: { community: number; academy: number; level: number; levelName: string; next: number | null; progress: number };
  certificates: number;
  continueLesson: ContinueLesson | null;
  nextSession: OverviewSession | null;
  events: OverviewSession[];
  paths: { title: string; lessons: number; href: string }[];
  liveNow: boolean;
};

/**
 * Everything the Overview shows, for one member, in one round of parallel
 * queries. Only real data: anything a member has not done yet comes back as
 * zero or null and the page shows an empty state, never a sample number.
 */
export async function getPremiumOverview(userId: string, now = Date.now()): Promise<PremiumOverview> {
  const today = dayKey(now);
  const week = weekDays(today);

  const [user, profile, progress, certificates, sessions, weekXp, catalog, cfg] = await Promise.all([
    prisma.user.findUnique({ where: { id: userId }, select: { name: true, email: true, image: true, username: true, xp: true } }),
    prisma.academyProfile.findUnique({ where: { userId }, select: { xp: true, streak: true, bestStreak: true } }),
    prisma.academyProgress.findMany({ where: { userId }, select: { moduleId: true, completedAt: true } }),
    prisma.academyCertificate.count({ where: { userId, status: "issued" } }),
    prisma.academyLive.findMany({
      where: { status: { in: ["scheduled", "live"] }, scheduledAt: { gte: new Date(now - 3 * 3_600_000) } },
      orderBy: { scheduledAt: "asc" },
      take: 4,
      select: { id: true, title: true, scheduledAt: true, status: true, _count: { select: { participants: true } } },
    }),
    prisma.academyXp.findMany({
      where: { userId, createdAt: { gte: new Date(`${week[0]}T00:00:00Z`) } },
      select: { createdAt: true },
    }),
    getCatalog(),
    loadConfig(),
  ]);

  const name = user?.name?.trim() || user?.email?.split("@")[0] || "Member";
  const completed = new Map(progress.map((p) => [p.moduleId, p.completedAt.getTime()]));
  const published = new Set(catalog.flatMap((c) => c.modules.map((m) => m.id)));
  const done = [...completed.keys()].filter((id) => published.has(id)).length;
  const total = published.size;
  const lvl = levelFor(profile?.xp ?? 0, cfg.levels);

  const toSession = (s: (typeof sessions)[number]): OverviewSession => {
    const iso = s.scheduledAt.toISOString();
    return {
      id: s.id,
      title: s.title,
      when: formatIst(iso),
      ...dateTile(iso),
      live: s.status === "live",
      attending: s._count.participants,
      href: `/academy/live/${s.id}`,
    };
  };

  return {
    user: {
      name,
      firstName: name.split(/\s+/)[0],
      image: publicImageUrl(user?.image, userId),
      username: user?.username ?? null,
    },
    streak: {
      days: profile?.streak ?? 0,
      best: profile?.bestStreak ?? 0,
      week: weekDots(new Set(weekXp.map((x) => dayKey(x.createdAt.getTime()))), today),
    },
    academy: { percent: total ? Math.round((done / total) * 100) : 0, done, total },
    xp: {
      community: user?.xp ?? 0,
      academy: lvl.xp,
      level: lvl.level,
      levelName: lvl.name,
      next: lvl.next,
      progress: lvl.progress,
    },
    certificates,
    continueLesson: pickContinue(catalog, completed),
    nextSession: sessions[0] ? toSession(sessions[0]) : null,
    events: sessions.map(toSession).slice(0, 3),
    paths: catalog.slice(0, 4).map((c) => ({ title: c.title, lessons: c.modules.length, href: `/academy/learn/${c.slug}` })),
    liveNow: sessions.some((s) => s.status === "live"),
  };
}
