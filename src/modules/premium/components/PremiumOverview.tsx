"use client";

/* eslint-disable @next/next/no-img-element -- decorative art is pre-sized WebP in /public/premium, uploaded banners are already sized; next/image would add Vercel transfer for no gain (cost-check trap 3). */
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Play, Users, ArrowRight, Clock, Crown, BellRing, BellOff, ArrowUpRight, Check, CircleAlert, SlidersHorizontal,
  X, Lock, ExternalLink, Pin, Sparkles, Eye, EyeOff, CalendarClock,
} from "lucide-react";
import { useTickerPoll } from "@modules/markets/lib/useTickerPoll";
import type { PremiumOverview as Data, OverviewSession } from "../lib/overview";
import { usePremiumPrefs, setPremiumPrefs, CARDS, WATCHABLE, WATCH_MAX, type CardId } from "../lib/prefs";
import { useGlobalMarket } from "../lib/useGlobalMarket";
import { Icon3D } from "./Icon3D";
import { ChartThumb } from "./PremiumIcons";
import { Avatar } from "./PremiumShell";
import { GoalCard, PulseCard, WeekCard, Head } from "./InsightCards";

/** Stagger index for the entrance animation (CSS only: visible without JS). */
const st = (i: number) => ({ "--i": i }) as React.CSSProperties;

/** "Dec 05" in UTC, so server and browser agree (CLAUDE.md, #418). */
const shortDate = (iso: string) => new Date(iso).toLocaleDateString("en-US", { month: "short", day: "2-digit", timeZone: "UTC" });

function Failed({ what }: { what: string }) {
  return <p className="pm-failed"><CircleAlert /> {what} could not load right now. It will be back on refresh.</p>;
}

// ── Ticker: the member's own watchlist ─────────────────────────────────────
function Ticker({ onEdit }: { onEdit: () => void }) {
  const { coins } = useTickerPoll();
  const prefs = usePremiumPrefs();
  const g = useGlobalMarket();
  const fmtCap = (n: number) => (n >= 1e12 ? `$${(n / 1e12).toFixed(2)}T` : `$${(n / 1e9).toFixed(0)}B`);
  return (
    <section className="pm-card pm-ticker pm-enter" style={st(0)} aria-label="Your watchlist">
      <div className="pm-ticks">
        {prefs.watchlist.map((s) => {
          const c = coins?.find((x) => x.symbol.toUpperCase() === s);
          return (
            <span key={s} className="pm-tick">
              {c ? <img src={c.image} alt="" className="pm-coin" /> : <span className="pm-coin pm-coin-blank" />}
              <b>{s}</b>
              {c ? (
                <>
                  <b className="pm-tick-price">${c.price.toLocaleString("en-US", { maximumFractionDigits: c.price < 10 ? 4 : c.price < 1000 ? 2 : 0 })}</b>
                  <em className={c.change < 0 ? "is-down" : ""}>{c.change >= 0 ? "+" : ""}{c.change.toFixed(2)}%</em>
                </>
              ) : (
                <b className="pm-tick-wait">…</b>
              )}
              <i className="pm-tsep" />
            </span>
          );
        })}
      </div>
      <span className="pm-mcap">
        {g ? (
          <>Market Cap: {fmtCap(g.marketCap)} <em className={g.mcapChange24h < 0 ? "is-down" : ""}>{g.mcapChange24h >= 0 ? "+" : ""}{g.mcapChange24h.toFixed(2)}%</em></>
        ) : (
          "Market Cap: …"
        )}
      </span>
      <button type="button" className="pm-tick-edit" onClick={onEdit} aria-label="Edit watchlist" title="Edit watchlist">
        <SlidersHorizontal />
      </button>
    </section>
  );
}

// ── Hero: a member's briefing, same design as the reference ───────────────
function Hero({ banner, data, next, onCustomize }: { banner: { light: string | null; dark: string | null }; data: Data; next: OverviewSession | null; onCustomize: () => void }) {
  return (
    <section className="pm-hero pm-enter" style={st(1)}>
      {banner.light ? <img src={banner.light} alt="" className="pm-only-light pm-hero-custom" /> : <img src="/premium/hero-light.webp" alt="" className="pm-only-light pm-hero-art" />}
      {banner.dark ? <img src={banner.dark} alt="" className="pm-only-dark pm-hero-custom" /> : <img src="/premium/hero-dark.webp" alt="" className="pm-only-dark pm-hero-art" />}
      {(banner.light || banner.dark) && <span className={`pm-hero-scrim${banner.light ? " has-light" : ""}${banner.dark ? " has-dark" : ""}`} aria-hidden />}
      <span className="pm-hero-sheen" aria-hidden />
      <div className="pm-hero-body">
        <div className="pm-eyebrow"><Crown className="h-[1.625rem] w-[1.625rem]" fill="currentColor" strokeWidth={1.3} /> XYZ CRYPTO PREMIUM · MEMBER</div>
        <h2>Alpha · Research · Live · <span className="pm-gold-text">Edge</span></h2>
        <ul className="pm-hero-facts">
          <li><Sparkles /> {data.researchThisWeek ? `${data.researchThisWeek} new ${data.researchThisWeek === 1 ? "post" : "posts"} this week` : data.research.length ? "Latest research below" : "Fresh alpha soon"}</li>
          <li><CalendarClock /> {next ? (next.live ? "Live session on now" : `Next live: ${next.month} ${next.day}`) : "Live sessions soon"}</li>
          <li><Icon3D kind="flame" tone="fire" className="pm-hero-fact-icon" /> {data.streak.days ? `${data.streak.days}-day streak` : "Start your streak"}</li>
        </ul>
        <div className="pm-hero-cta">
          <a href="#alpha" className="pm-btn pm-btn-primary"><Sparkles className="h-[1.375rem] w-[1.375rem]" strokeWidth={2.2} /> Latest Alpha</a>
          <button type="button" className="pm-btn pm-btn-outline" onClick={onCustomize}><SlidersHorizontal className="h-[1.375rem] w-[1.375rem]" strokeWidth={2.2} /> Customize</button>
        </div>
      </div>
    </section>
  );
}

// ── Cards ─────────────────────────────────────────────────────────────────
function ReminderButton({ session }: { session: OverviewSession }) {
  const prefs = usePremiumPrefs();
  const on = prefs.reminders.includes(session.id);
  if (session.live) return <Link href="/premium/live" className="pm-btn pm-btn-gold">Join Now</Link>;
  return (
    <button
      type="button"
      className={`pm-btn pm-btn-gold${on ? " is-on" : ""}`}
      aria-pressed={on}
      onClick={() => setPremiumPrefs((p) => ({ reminders: on ? p.reminders.filter((id) => id !== session.id) : [...p.reminders, session.id] }))}
    >
      {on ? <BellOff className="h-5 w-5" strokeWidth={2.2} /> : <BellRing className="h-5 w-5" strokeWidth={2.2} />}
      {on ? "Reminder Set" : "Set Reminder"}
    </button>
  );
}

function LearnCard({ data }: { data: Data }) {
  const lesson = data.continueLesson;
  const failed = data.failed.includes("catalog") || data.failed.includes("progress");
  return (
    <section className="pm-card pm-pad pm-enter" style={st(6)}>
      <Head icon={<Icon3D kind="book" tone="gold" className="pm-head-art" />} title="Continue Learning" href="/premium/academy" link="View All" />
      {failed ? (
        <Failed what="Your lessons" />
      ) : lesson ? (
        <div className="pm-learn">
          <Link href="/premium/academy" aria-label={`Open ${lesson.moduleTitle}`} className="pm-thumb-link"><ChartThumb className="pm-thumb" label={lesson.categoryTitle} /></Link>
          <div className="min-w-0 flex-1">
            <div className="pm-learn-title truncate">{lesson.categoryTitle}</div>
            <div className="pm-learn-sub">Lesson {lesson.index} of {lesson.count} &nbsp;•&nbsp; {lesson.moduleTitle}</div>
            <div className="pm-learn-prog"><span className="pm-bar"><i style={{ width: `${lesson.percent}%` }} /></span><b>{lesson.percent}%</b></div>
            <Link href="/premium/academy" className="pm-btn pm-btn-gold"><Play className="h-5 w-5" strokeWidth={2.4} /> {lesson.index > 1 ? "Resume Lesson" : "Start Lesson"}</Link>
          </div>
        </div>
      ) : (
        <div className="pm-empty">
          <Icon3D kind="cert" tone="purple" anim="float" className="pm-empty-icon" />
          <p>{data.academy.total ? "Every lesson is complete. Great work." : "Lessons are on the way."}</p>
        </div>
      )}
    </section>
  );
}

function LiveCard({ session }: { session: OverviewSession | null }) {
  return (
    <section className="pm-card pm-pad pm-live pm-enter" style={st(7)}>
      <img src="/premium/livewave-light.webp" alt="" className="pm-only-light pm-livewave-img" />
      <img src="/premium/mic-dark.webp" alt="" className="pm-only-dark pm-mic" />
      <Head icon={<Icon3D kind="live" tone="fire" anim="pulse" className="pm-head-art" />} title="Next Live Session" href="/premium/live" link="View Schedule" />
      {session ? (
        <div className="pm-live-body">
          <div className="pm-date"><span>{session.month}</span><b>{session.day}</b></div>
          <div className="min-w-0 flex-1">
            <div className="pm-live-title">{session.title}</div>
            <div className="pm-live-meta"><Clock strokeWidth={2.2} /> {session.live ? <span className="pm-live-now">Live now</span> : session.when}</div>
            <div className="pm-live-meta-row">
              <span className="pm-live-meta"><Users strokeWidth={2.2} /> {session.attending} attending</span>
              <ReminderButton session={session} />
            </div>
          </div>
        </div>
      ) : (
        <div className="pm-empty pm-empty-live"><p>No live session is scheduled yet. New ones show up here first, and you can set a reminder.</p></div>
      )}
    </section>
  );
}

function AlphaCard({ data }: { data: Data }) {
  return (
    <section className="pm-card pm-pad pm-alpha pm-enter" style={st(8)} id="alpha">
      <Head icon={<Icon3D kind="research" tone="blue" className="pm-head-art" />} title="Alpha & Research" />
      {data.failed.includes("research") ? (
        <Failed what="Research" />
      ) : data.research.length === 0 ? (
        <div className="pm-empty"><p>The first members-only reports land here.</p></div>
      ) : (
        <ul className="pm-alpha-list">
          {data.research.map((r, i) => (
            <li key={r.slug} className={i === 0 ? "is-lead" : ""}>
              <a href={`/research/${r.slug}`} target="_blank" rel="noopener noreferrer">
                <span className="pm-alpha-meta">
                  <span className={`pm-tag${r.premium ? " is-premium" : ""}`}>{r.premium ? <><Lock /> Premium</> : r.category}</span>
                  <time dateTime={r.createdAt}>{shortDate(r.createdAt)}</time>
                </span>
                <b>{r.title}</b>
                {i === 0 && r.excerpt && <small>{r.excerpt}</small>}
              </a>
              <ExternalLink className="pm-alpha-go" aria-hidden />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function DeskCard({ data }: { data: Data }) {
  return (
    <section className="pm-card pm-pad pm-desk pm-enter" style={st(9)} id="desk">
      <Head icon={<Icon3D kind="airdrops" tone="emerald" className="pm-head-art" />} title="Airdrop Desk" />
      {data.failed.includes("desk") ? (
        <Failed what="The airdrop desk" />
      ) : data.desk.length === 0 ? (
        <div className="pm-empty"><p>Airdrop and points updates from the team show up here.</p></div>
      ) : (
        <ul className="pm-desk-list">
          {data.desk.map((d) => {
            const inner = (
              <>
                <span className="pm-alpha-meta">
                  {d.pinned && <span className="pm-tag is-pin"><Pin /> Pinned</span>}
                  {d.program && <span className="pm-tag">{d.program}</span>}
                  <time dateTime={d.createdAt}>{shortDate(d.createdAt)}</time>
                </span>
                <b>{d.title}</b>
                <small>{d.body}</small>
              </>
            );
            return (
              <li key={d.id}>
                {d.url ? <a href={d.url} target="_blank" rel="noopener noreferrer">{inner}</a> : <div>{inner}</div>}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

function ProfileCard({ data, user }: { data: Data; user: { firstName: string; name: string; image: string | null; membership: string } }) {
  const nextXp = data.xp.next;
  return (
    <section className="pm-card pm-profile pm-enter" style={st(2)}>
      <img src="/premium/profilecorner-light.webp" alt="" className="pm-only-light pm-profile-img" />
      <div className="flex items-center gap-[0.875rem]">
        <span className="pm-profile-avatar"><Avatar name={user.name} image={user.image} className="h-full w-full" /></span>
        <div className="min-w-0">
          <div className="pm-profile-name truncate">{user.firstName} <Crown className="pm-only-light h-[1.5rem] w-[1.5rem] text-[#e8b23a]" fill="currentColor" strokeWidth={1.3} /></div>
          <div className="pm-profile-role">{user.membership === "Premium" ? "Premium Member" : "Super Admin"} <Crown className="pm-only-dark h-4 w-4 text-[#e8b23a]" fill="currentColor" strokeWidth={1.3} /></div>
        </div>
      </div>
      <div className="pm-level">
        <b>Level {data.xp.level}</b>
        <span>{nextXp == null ? `${data.xp.academy.toLocaleString("en-US")} XP · Max` : `${data.xp.academy.toLocaleString("en-US")} / ${nextXp.toLocaleString("en-US")} XP`}</span>
      </div>
      <span className="pm-bar pm-bar-lg" role="progressbar" aria-label="Level progress" aria-valuenow={Math.round(data.xp.progress * 100)} aria-valuemin={0} aria-valuemax={100}><i style={{ width: `${Math.round(data.xp.progress * 100)}%` }} /></span>
    </section>
  );
}

function StreakCard({ data }: { data: Data }) {
  return (
    <section className="pm-card pm-pad-s pm-enter" style={st(4)}>
      <div className="pm-rail-head">
        <h3><Icon3D kind="flame" tone="fire" anim="flicker" className="pm-rail-art" /> Your Streak</h3>
        <span className="pm-rail-best">Best {data.streak.best}</span>
      </div>
      <div className="pm-week">
        {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d, i) => {
          const s = data.streak.week[i];
          return (
            <div key={d}>
              <span>{d}</span>
              <i className={s === "done" ? "done" : s === "today" ? "today" : "todo"} title={s} style={st(i)}>{s === "done" && <Check strokeWidth={3.5} />}</i>
            </div>
          );
        })}
      </div>
    </section>
  );
}

function EventsCard({ sessions }: { sessions: OverviewSession[] }) {
  return (
    <section className="pm-card pm-pad-s pm-events-card pm-enter" style={st(6)}>
      <div className="pm-rail-head">
        <h3><Icon3D kind="calendar" tone="green" className="pm-rail-art" /> Upcoming Events</h3>
        <Link href="/premium/live" className="pm-small">View All <ArrowRight className="h-4 w-4" strokeWidth={2.4} /></Link>
      </div>
      {sessions.length ? (
        <ul className="pm-events">
          {sessions.slice(0, 4).map((e) => (
            <li key={e.id}>
              <span className="pm-event-icon"><Play strokeWidth={2} /></span>
              <Link href="/premium/live" className="min-w-0"><b className="truncate">{e.title}</b><span>{e.live ? "Live now" : e.when}</span></Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="pm-empty-text">No upcoming events yet. Live sessions and community calls appear here.</p>
      )}
    </section>
  );
}

// ── Customize ─────────────────────────────────────────────────────────────
function CustomizePanel({ open, onClose, focus }: { open: boolean; onClose: () => void; focus: "cards" | "watchlist" }) {
  const prefs = usePremiumPrefs();
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    ref.current?.querySelector<HTMLElement>(focus === "watchlist" ? "#pm-cz-watch button" : "#pm-cz-cards button")?.focus();
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose, focus]);
  if (!open) return null;
  const toggleCard = (id: CardId) => setPremiumPrefs((p) => ({ hidden: p.hidden.includes(id) ? p.hidden.filter((x) => x !== id) : [...p.hidden, id] }));
  const toggleCoin = (s: string) =>
    setPremiumPrefs((p) => {
      if (p.watchlist.includes(s)) return p.watchlist.length > 1 ? { watchlist: p.watchlist.filter((x) => x !== s) } : {};
      return p.watchlist.length < WATCH_MAX ? { watchlist: [...p.watchlist, s] } : {};
    });
  return (
    <div className="pm-cz-layer" role="dialog" aria-modal="true" aria-label="Customize your dashboard" onPointerDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="pm-cz" ref={ref}>
        <div className="pm-cz-head">
          <h2><SlidersHorizontal /> Customize your dashboard</h2>
          <button type="button" onClick={onClose} aria-label="Close"><X /></button>
        </div>
        <h3>Watchlist <small>Pick up to {WATCH_MAX} coins for the top bar</small></h3>
        <div className="pm-cz-coins" id="pm-cz-watch">
          {WATCHABLE.map((s) => {
            const on = prefs.watchlist.includes(s);
            const full = !on && prefs.watchlist.length >= WATCH_MAX;
            return (
              <button key={s} type="button" aria-pressed={on} disabled={full} className={on ? "is-on" : ""} onClick={() => toggleCoin(s)}>
                {on && <Check strokeWidth={3} />}{s}
              </button>
            );
          })}
        </div>
        <h3>Cards <small>Show only what you use</small></h3>
        <ul className="pm-cz-cards" id="pm-cz-cards">
          {CARDS.map((c) => {
            const shown = !prefs.hidden.includes(c.id);
            return (
              <li key={c.id}>
                <button type="button" role="switch" aria-checked={shown} onClick={() => toggleCard(c.id)} className={shown ? "is-on" : ""}>
                  {shown ? <Eye /> : <EyeOff />}
                  <span>{c.label}</span>
                  <i className="pm-switch-mini" />
                </button>
              </li>
            );
          })}
        </ul>
        <p className="pm-cz-note">Saved on this device. <button type="button" className="pm-link-btn" onClick={() => setPremiumPrefs({ hidden: [], watchlist: ["BTC", "ETH", "SOL"] })}>Reset to default</button></p>
      </div>
    </div>
  );
}

// ── Page ──────────────────────────────────────────────────────────────────
export function PremiumOverview({
  data,
  sessions,
  user,
  banner,
}: {
  data: Data;
  sessions: OverviewSession[];
  user: { firstName: string; name: string; image: string | null; membership: string };
  banner: { light: string | null; dark: string | null };
}) {
  const prefs = usePremiumPrefs();
  const [cz, setCz] = useState<null | "cards" | "watchlist">(null);
  const show = (id: CardId) => !prefs.hidden.includes(id);
  const failed = (k: string) => data.failed.includes(k);
  const next = sessions[0] ?? null;

  return (
    <div className="pm-dgrid">
      <div className="pm-dcol">
        <Ticker onEdit={() => setCz("watchlist")} />
        <Hero banner={banner} data={data} next={next} onCustomize={() => setCz("cards")} />

        <div className="pm-stats">
          <section className="pm-card pm-stat s1 pm-enter" style={st(2)}>
            <Icon3D kind="flame" tone="fire" anim="flicker" className="pm-stat-svg" /><i className="pm-stat-div" />
            <div className="min-w-0">
              <div className="pm-stat-label">Learning Streak</div>
              <div className="pm-stat-value">{data.streak.days} {data.streak.days === 1 ? "Day" : "Days"}</div>
            </div>
          </section>
          <section className="pm-card pm-stat s2 pm-enter" style={st(3)}>
            <Icon3D kind="layers" tone="green" anim="float" className="pm-stat-svg pm-tone-swap" /><i className="pm-stat-div" />
            <div className="min-w-0 flex-1">
              <div className="pm-stat-label">Academy</div>
              <div className="pm-stat-value">{data.academy.percent}% <span className="pm-bar pm-bar-sm" role="progressbar" aria-label="Academy progress" aria-valuenow={data.academy.percent} aria-valuemin={0} aria-valuemax={100}><i style={{ width: `${data.academy.percent}%` }} /></span></div>
            </div>
          </section>
          <section className="pm-card pm-stat s3 pm-enter" style={st(4)}>
            <Icon3D kind="trophy" tone="gold" anim="float" className="pm-stat-svg" /><i className="pm-stat-div" />
            <div className="min-w-0">
              <div className="pm-stat-label">Community XP</div>
              <div className="pm-stat-value">{failed("xp") ? "–" : data.xp.community.toLocaleString("en-US")}</div>
            </div>
          </section>
          <section className="pm-card pm-stat s4 pm-enter" style={st(5)}>
            <Icon3D kind="cert" tone="purple" anim="float" className="pm-stat-svg" /><i className="pm-stat-div" />
            <div className="min-w-0">
              <div className="pm-stat-label">Certificates</div>
              <div className="pm-stat-value">{failed("certificates") ? "–" : String(data.certificates).padStart(2, "0")}</div>
            </div>
          </section>
        </div>

        {(show("learn") || show("live")) && (
          <div className="pm-pair">
            {show("learn") && <LearnCard data={data} />}
            {show("live") && <LiveCard session={next} />}
          </div>
        )}

        {show("alpha") && <AlphaCard data={data} />}

        {(show("desk") || show("pulse")) && (
          <div className="pm-pair">
            {show("desk") && <DeskCard data={data} />}
            {show("pulse") && <PulseCard />}
          </div>
        )}
      </div>

      <div className="pm-drail">
        <ProfileCard data={data} user={user} />
        {show("goal") && <GoalCard goal={data.goal} />}
        <StreakCard data={data} />
        {show("week") && <WeekCard week={data.week} />}
        {show("events") && <EventsCard sessions={sessions} />}
        <button type="button" className="pm-cz-open" onClick={() => setCz("cards")}><SlidersHorizontal /> Customize dashboard <ArrowUpRight /></button>
      </div>

      <CustomizePanel open={cz !== null} focus={cz ?? "cards"} onClose={() => setCz(null)} />
    </div>
  );
}
