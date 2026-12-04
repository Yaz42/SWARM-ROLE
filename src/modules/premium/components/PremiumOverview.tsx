"use client";

/* eslint-disable @next/next/no-img-element -- decorative art is pre-sized WebP in /public/premium; next/image would add Vercel transfer for no gain (cost-check trap 3). */
import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Play,
  Users,
  ArrowRight,
  Clock,
  Crown,
  BellRing,
  BellOff,
  ArrowUpRight,
  Check,
  CircleAlert,
} from "lucide-react";
import { useTickerPoll } from "@modules/markets/lib/useTickerPoll";
import type { PremiumOverview as Data, OverviewSession } from "../lib/overview";
import { usePremiumPrefs, setPremiumPrefs } from "../lib/prefs";
import { Icon3D } from "./Icon3D";
import { Avatar } from "./PremiumShell";
import { ChartThumb } from "./PremiumIcons";

const PATH_ICONS = ["paths", "research", "airdrops", "layers"] as const;
const PATH_TONES = ["p1", "p2", "p3", "p4"];
const QUICK = [
  {
    slug: "academy",
    label: "Academy",
    icon: "academy",
    tone: "teal",
    cls: "q1",
  },
  {
    slug: "community",
    label: "Community",
    icon: "community",
    tone: "green",
    cls: "q2",
  },
  {
    slug: "airdrops",
    label: "Airdrops",
    icon: "airdrops",
    tone: "emerald",
    cls: "q3",
  },
  {
    slug: "rewards",
    label: "Rewards",
    icon: "rewards",
    tone: "amber",
    cls: "q4",
  },
  { slug: "labs", label: "XYZ Labs", icon: "labs", tone: "purple", cls: "q5" },
] as const;

/** Stagger index for the entrance animation (CSS only: visible without JS). */
const st = (i: number) => ({ "--i": i }) as React.CSSProperties;

function CardHead({
  icon,
  title,
  href,
  link,
}: {
  icon: React.ReactNode;
  title: string;
  href?: string;
  link?: string;
}) {
  return (
    <div className="pm-card-head">
      <h3>
        {icon} {title}
      </h3>
      {href && link && (
        <Link href={href}>
          {link}{" "}
          <ArrowRight
            className="h-[1.0625rem] w-[1.0625rem]"
            strokeWidth={2.4}
          />
        </Link>
      )}
    </div>
  );
}

function Failed({ what }: { what: string }) {
  return (
    <p className="pm-failed">
      <CircleAlert /> {what} could not load right now. It will be back on
      refresh.
    </p>
  );
}

function Ticker() {
  const { coins } = useTickerPoll();
  const [mcap, setMcap] = useState<{ cap: number; change: number } | null>(
    null,
  );
  useEffect(() => {
    // One read of the shared, edge-cached market summary (s-maxage=200). No
    // polling: the market cap does not move enough to be worth a timer here.
    const ctrl = new AbortController();
    fetch("/api/markets/global", { signal: ctrl.signal })
      .then((r) => r.json())
      .then(
        (j) =>
          j?.marketCap > 0 &&
          setMcap({ cap: j.marketCap, change: Number(j.mcapChange24h) || 0 }),
      )
      .catch(() => {});
    return () => ctrl.abort();
  }, []);
  const pick = ["BTC", "ETH", "SOL"].map((s) => ({
    s,
    c: coins?.find((c) => c.symbol.toUpperCase() === s),
  }));
  const fmtCap = (n: number) =>
    n >= 1e12 ? `$${(n / 1e12).toFixed(2)}T` : `$${(n / 1e9).toFixed(0)}B`;
  return (
    <section
      className="pm-card pm-ticker pm-enter"
      style={st(0)}
      aria-label="Market prices"
    >
      {pick.map(({ s, c }) => (
        <span key={s} className="pm-tick">
          {c ? (
            <img src={c.image} alt="" className="pm-coin" />
          ) : (
            <span className="pm-coin pm-coin-blank" />
          )}
          <b>{s}</b>
          {c ? (
            <>
              <b>
                $
                {c.price.toLocaleString("en-US", {
                  maximumFractionDigits: c.price < 1000 ? 2 : 0,
                })}
              </b>
              <em className={c.change < 0 ? "is-down" : ""}>
                {c.change >= 0 ? "+" : ""}
                {c.change.toFixed(2)}%
              </em>
            </>
          ) : (
            <b className="pm-tick-wait">…</b>
          )}
          <i className="pm-tsep" />
        </span>
      ))}
      <span className="pm-mcap">
        {mcap ? (
          <>
            Market Cap: {fmtCap(mcap.cap)}{" "}
            <em className={mcap.change < 0 ? "is-down" : ""}>
              {mcap.change >= 0 ? "+" : ""}
              {mcap.change.toFixed(2)}%
            </em>
          </>
        ) : (
          "Market Cap: …"
        )}
        <ArrowUpRight className="h-[1.125rem] w-[1.125rem]" strokeWidth={2.2} />
      </span>
    </section>
  );
}

function ReminderButton({ session }: { session: OverviewSession }) {
  const prefs = usePremiumPrefs();
  const on = prefs.reminders.includes(session.id);
  if (session.live) {
    return (
      <Link
        href="/premium/live"
        className="pm-btn pm-btn-gold pm-only-light-flex"
      >
        Join Now
      </Link>
    );
  }
  return (
    <button
      type="button"
      className={`pm-btn pm-btn-gold pm-only-light-flex${on ? " is-on" : ""}`}
      aria-pressed={on}
      onClick={() =>
        setPremiumPrefs((p) => ({
          reminders: on
            ? p.reminders.filter((id) => id !== session.id)
            : [...p.reminders, session.id],
        }))
      }
    >
      {on ? (
        <BellOff className="h-5 w-5" strokeWidth={2.2} />
      ) : (
        <BellRing className="h-5 w-5" strokeWidth={2.2} />
      )}
      {on ? "Reminder Set" : "Set Reminder"}
    </button>
  );
}

export function PremiumOverview({
  data,
  sessions,
  user,
  banner,
  onboarded,
}: {
  data: Data;
  sessions: OverviewSession[];
  user: {
    firstName: string;
    name: string;
    image: string | null;
    membership: string;
  };
  banner: { light: string | null; dark: string | null };
  onboarded: boolean;
}) {
  const firstName = user.firstName;
  const lesson = data.continueLesson;
  const session = sessions[0] ?? null;
  const nextXp = data.xp.next;
  const failed = (k: string) => data.failed.includes(k);

  return (
    <div className="pm-grid">
      <div className="pm-col">
        <Ticker />

        <section className="pm-hero pm-enter" style={st(1)}>
          {/* Uploaded hero (Admin → Premium) covers the whole card; otherwise the built-in art. */}
          {banner.light ? (
            <img
              src={banner.light}
              alt=""
              className="pm-only-light pm-hero-custom"
            />
          ) : (
            <img
              src="/premium/hero-light.webp"
              alt=""
              className="pm-only-light pm-hero-art"
            />
          )}
          {banner.dark ? (
            <img
              src={banner.dark}
              alt=""
              className="pm-only-dark pm-hero-custom"
            />
          ) : (
            <img
              src="/premium/hero-dark.webp"
              alt=""
              className="pm-only-dark pm-hero-art"
            />
          )}
          {(banner.light || banner.dark) && (
            <span
              className={`pm-hero-scrim${banner.light ? " has-light" : ""}${banner.dark ? " has-dark" : ""}`}
              aria-hidden
            />
          )}
          <span className="pm-hero-sheen" aria-hidden />
          <div className="pm-hero-body">
            <div className="pm-eyebrow">
              <Crown
                className="h-[1.625rem] w-[1.625rem]"
                fill="currentColor"
                strokeWidth={1.3}
              />{" "}
              XYZ CRYPTO PREMIUM
            </div>
            <h2>
              Learn · Research · Trade ·{" "}
              <span className="pm-gold-text">Earn</span>
            </h2>
            <p>
              A complete Web3 hub to level up your trading, on-chain research
              and airdrop journey, with a premium community.
            </p>
            <div className="pm-hero-cta">
              <Link href="/premium/academy" className="pm-btn pm-btn-primary">
                <Play className="h-[1.375rem] w-[1.375rem]" strokeWidth={2.2} />{" "}
                Continue Learning
              </Link>
              <Link href="/premium/community" className="pm-btn pm-btn-outline">
                <Users
                  className="h-[1.375rem] w-[1.375rem]"
                  strokeWidth={2.2}
                />{" "}
                Explore Community
              </Link>
            </div>
          </div>
        </section>

        <div className="pm-stats">
          <section className="pm-card pm-stat s1 pm-enter" style={st(2)}>
            <Icon3D
              kind="flame"
              tone="fire"
              anim="flicker"
              className="pm-stat-svg"
            />
            <i className="pm-stat-div" />
            <div>
              <div className="pm-stat-label">Learning Streak</div>
              <div className="pm-stat-value">
                {data.streak.days} {data.streak.days === 1 ? "Day" : "Days"}{" "}
                {data.streak.best > 0 && (
                  <span className="pm-delta" title="Best streak">
                    Best {data.streak.best}
                  </span>
                )}
              </div>
            </div>
          </section>
          <section className="pm-card pm-stat s2 pm-enter" style={st(3)}>
            <Icon3D
              kind="layers"
              tone="green"
              anim="float"
              className="pm-stat-svg pm-tone-swap"
            />
            <i className="pm-stat-div" />
            <div className="min-w-0 flex-1">
              <div className="pm-stat-label">Academy Progress</div>
              <div className="pm-stat-value">
                {data.academy.percent}%{" "}
                <span
                  className="pm-bar pm-bar-sm"
                  role="progressbar"
                  aria-label="Academy progress"
                  aria-valuenow={data.academy.percent}
                  aria-valuemin={0}
                  aria-valuemax={100}
                >
                  <i style={{ width: `${data.academy.percent}%` }} />
                </span>
              </div>
            </div>
          </section>
          <section className="pm-card pm-stat s3 pm-enter" style={st(4)}>
            <Icon3D
              kind="trophy"
              tone="gold"
              anim="float"
              className="pm-stat-svg"
            />
            <i className="pm-stat-div" />
            <div>
              <div className="pm-stat-label">Community XP</div>
              <div className="pm-stat-value">
                {failed("xp")
                  ? "–"
                  : `${data.xp.community.toLocaleString("en-US")} XP`}
              </div>
            </div>
          </section>
          <section className="pm-card pm-stat s4 pm-enter" style={st(5)}>
            <Icon3D
              kind="cert"
              tone="purple"
              anim="float"
              className="pm-stat-svg"
            />
            <i className="pm-stat-div" />
            <div>
              <div className="pm-stat-label">Certificates</div>
              <div className="pm-stat-value">
                {failed("certificates")
                  ? "–"
                  : String(data.certificates).padStart(2, "0")}
              </div>
            </div>
          </section>
        </div>

        <div className="pm-row pm-row-1">
          <section className="pm-card pm-pad pm-enter" style={st(6)}>
            <CardHead
              icon={<Icon3D kind="book" tone="gold" className="pm-head-art" />}
              title="Continue Learning"
              href="/premium/academy"
              link="View All"
            />
            {failed("catalog") || failed("progress") ? (
              <Failed what="Your lessons" />
            ) : lesson ? (
              <div className="pm-learn">
                <Link
                  href="/premium/academy"
                  aria-label={`Open ${lesson.moduleTitle}`}
                  className="pm-thumb-link"
                >
                  <ChartThumb
                    className="pm-thumb"
                    label={lesson.categoryTitle}
                  />
                </Link>
                <div className="min-w-0 flex-1">
                  <div className="pm-learn-title truncate">
                    {lesson.categoryTitle}
                  </div>
                  <div className="pm-learn-sub">
                    Lesson {lesson.index} of {lesson.count} &nbsp;•&nbsp;{" "}
                    {lesson.moduleTitle}
                  </div>
                  <div className="pm-learn-prog">
                    <span className="pm-bar">
                      <i style={{ width: `${lesson.percent}%` }} />
                    </span>
                    <b>{lesson.percent}%</b>
                  </div>
                  <Link href="/premium/academy" className="pm-btn pm-btn-gold">
                    <Play className="h-5 w-5" strokeWidth={2.4} />{" "}
                    {lesson.index > 1 ? "Resume Lesson" : "Start Lesson"}
                  </Link>
                </div>
              </div>
            ) : (
              <div className="pm-empty">
                <Icon3D
                  kind="cert"
                  tone="purple"
                  anim="float"
                  className="pm-empty-icon"
                />
                <p>
                  {data.academy.total
                    ? "Every lesson is complete. Great work."
                    : "Lessons are on the way."}
                </p>
              </div>
            )}
          </section>

          <section className="pm-card pm-pad pm-live pm-enter" style={st(7)}>
            <img
              src="/premium/livewave-light.webp"
              alt=""
              className="pm-only-light pm-livewave-img"
            />
            <img
              src="/premium/mic-dark.webp"
              alt=""
              className="pm-only-dark pm-mic"
            />
            <CardHead
              icon={
                <Icon3D
                  kind="live"
                  tone="fire"
                  anim="pulse"
                  className="pm-head-art"
                />
              }
              title="Next Live Session"
              href="/premium/live"
              link="View Schedule"
            />
            {session ? (
              <div className="pm-live-body">
                <div className="pm-date">
                  <span>{session.month}</span>
                  <b>{session.day}</b>
                </div>
                <div className="min-w-0 flex-1">
                  <div className="pm-live-title truncate">{session.title}</div>
                  <div className="pm-live-meta">
                    <Clock strokeWidth={2.2} />{" "}
                    {session.live ? (
                      <span className="pm-live-now">Live now</span>
                    ) : (
                      session.when
                    )}
                  </div>
                  <div className="pm-live-meta-row">
                    <span className="pm-live-meta">
                      <Users strokeWidth={2.2} /> {session.attending} attending
                    </span>
                    <ReminderButton session={session} />
                  </div>
                </div>
              </div>
            ) : (
              <div className="pm-empty pm-empty-live">
                <p>
                  No live session is scheduled yet. New ones show up here first.
                </p>
              </div>
            )}
          </section>
        </div>

        {/* Waitlist-period extras: gone once onboarding starts (owner, 2026-12-04). */}
        {!onboarded && (
          <div className="pm-row pm-row-2">
            <section className="pm-card pm-pad pm-enter" style={st(8)}>
              <CardHead
                icon={
                  <Icon3D kind="paths" tone="amber" className="pm-head-art" />
                }
                title="Your Learning Paths"
                href="/premium/academy"
                link="View All"
              />
              {failed("catalog") ? (
                <Failed what="Learning paths" />
              ) : (
                <div className="pm-paths">
                  {data.paths.map((p, i) => (
                    <Link
                      key={p.title}
                      href="/premium/academy"
                      className={`pm-path ${PATH_TONES[i % 4]}`}
                    >
                      <Icon3D
                        kind={PATH_ICONS[i % 4]}
                        tone={
                          (["green", "blue", "purple", "amber"] as const)[i % 4]
                        }
                        className="pm-path-icon"
                      />
                      <div className="pm-path-title">{p.title}</div>
                      <div className="pm-path-sub">
                        {p.lessons} {p.lessons === 1 ? "Lesson" : "Lessons"}
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </section>
            <section className="pm-card pm-pad pm-enter" style={st(9)}>
              <CardHead
                icon={
                  <Icon3D kind="bolt" tone="gold" className="pm-head-art" />
                }
                title="Quick Access"
              />
              <div className="pm-quick">
                {QUICK.map((q) => (
                  <Link
                    key={q.slug}
                    href={`/premium/${q.slug}`}
                    className={`pm-q ${q.cls}`}
                  >
                    <Icon3D kind={q.icon} tone={q.tone} className="pm-q-icon" />
                    <span>{q.label}</span>
                  </Link>
                ))}
                <button
                  type="button"
                  className="pm-q q6"
                  onClick={() => window.dispatchEvent(new Event("pm:search"))}
                >
                  <Icon3D kind="grid" tone="slate" className="pm-q-icon" />
                  <span>More</span>
                </button>
              </div>
            </section>
          </div>
        )}
      </div>

      <div className="pm-rail">
        <section className="pm-card pm-profile pm-enter" style={st(2)}>
          <img
            src="/premium/profilecorner-light.webp"
            alt=""
            className="pm-only-light pm-profile-img"
          />
          <div className="flex items-center gap-[0.875rem]">
            <span className="pm-profile-avatar">
              <Avatar
                name={user.name}
                image={user.image}
                className="h-full w-full"
              />
            </span>
            <div className="min-w-0">
              <div className="pm-profile-name truncate">
                {firstName}{" "}
                <Crown
                  className="pm-only-light h-[1.5rem] w-[1.5rem] text-[#e8b23a]"
                  fill="currentColor"
                  strokeWidth={1.3}
                />
              </div>
              <div className="pm-profile-role">
                {user.membership === "Premium"
                  ? "Premium Member"
                  : "Super Admin"}{" "}
                <Crown
                  className="pm-only-dark h-4 w-4 text-[#e8b23a]"
                  fill="currentColor"
                  strokeWidth={1.3}
                />
              </div>
            </div>
          </div>
          <div className="pm-level">
            <b>Level {data.xp.level}</b>
            <span>
              {nextXp == null
                ? `${data.xp.academy.toLocaleString("en-US")} XP · Max`
                : `${data.xp.academy.toLocaleString("en-US")} / ${nextXp.toLocaleString("en-US")} XP`}
            </span>
          </div>
          <span
            className="pm-bar pm-bar-lg"
            role="progressbar"
            aria-label="Level progress"
            aria-valuenow={Math.round(data.xp.progress * 100)}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <i style={{ width: `${Math.round(data.xp.progress * 100)}%` }} />
          </span>
        </section>

        <section className="pm-card pm-pad-s pm-enter" style={st(3)}>
          <div className="pm-rail-head">
            <h3>
              <Icon3D
                kind="flame"
                tone="fire"
                anim="flicker"
                className="pm-rail-art"
              />{" "}
              Your Streak
            </h3>
            <Link href="/premium/academy">
              View{" "}
              <ArrowRight
                className="h-[1.125rem] w-[1.125rem]"
                strokeWidth={2.4}
              />
            </Link>
          </div>
          <div className="pm-week">
            {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d, i) => {
              const s = data.streak.week[i];
              return (
                <div key={d}>
                  <span>{d}</span>
                  <i
                    className={
                      s === "done" ? "done" : s === "today" ? "today" : "todo"
                    }
                    title={s}
                    style={st(i)}
                  >
                    {s === "done" && <Check strokeWidth={3.5} />}
                  </i>
                </div>
              );
            })}
          </div>
        </section>

        <section
          className="pm-card pm-pad-s pm-events-card pm-enter"
          style={st(4)}
        >
          <div className="pm-rail-head">
            <h3>
              <Icon3D kind="calendar" tone="green" className="pm-rail-art" />{" "}
              Upcoming Events
            </h3>
            <Link href="/premium/live" className="pm-small">
              View All <ArrowRight className="h-4 w-4" strokeWidth={2.4} />
            </Link>
          </div>
          {sessions.length ? (
            <ul className="pm-events">
              {sessions.slice(0, 3).map((e) => (
                <li key={e.id}>
                  <span className="pm-event-icon">
                    <Play strokeWidth={2} />
                  </span>
                  <Link href="/premium/live" className="min-w-0">
                    <b className="truncate">{e.title}</b>
                    <span>{e.live ? "Live now" : e.when}</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="pm-empty-text">
              No upcoming events yet. Live sessions and community calls appear
              here.
            </p>
          )}
        </section>

        {!onboarded && (
          <section className="pm-labs pm-enter" style={st(5)}>
            <img
              src="/premium/labs-light.webp"
              alt=""
              className="pm-only-light pm-labs-img"
            />
            <img
              src="/premium/labs-dark.webp"
              alt=""
              className="pm-only-dark pm-labs-img-dark"
            />
            <div className="pm-labs-head">
              <Icon3D
                kind="rocket"
                tone="gold"
                anim="float"
                className="pm-labs-rocket-svg"
              />
              <span>
                XYZ Labs · <em>Early Access</em>
              </span>
            </div>
            <p>Be the first to try our upcoming products and features.</p>
            <Link href="/premium/labs" className="pm-labs-btn">
              Explore Roadmap{" "}
              <ArrowRight
                className="h-[1.375rem] w-[1.375rem]"
                strokeWidth={2.6}
              />
            </Link>
          </section>
        )}
      </div>
    </div>
  );
}
