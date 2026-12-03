"use client";

/* eslint-disable @next/next/no-img-element -- decorative art is pre-sized WebP in /public/premium; next/image would add Vercel transfer for no gain (cost-check trap 3). */
import { useState } from "react";
import Link from "next/link";
import {
  Home, GraduationCap, Users, Radio, BarChart3, Gem, Gift, FlaskConical, MessageSquare, Search, CalendarDays,
  ArrowRight, Play, Clock, Link2, LayoutGrid, Settings, Crown, Check, ArrowUpRight, Menu, X, Sun, Moon,
  ChartNoAxesColumnIncreasing, TrendingUp, BookOpenCheck,
} from "lucide-react";
import { useHydrated } from "@shared/hooks/useClientFlag";
import { useTickerPoll } from "@modules/markets/lib/useTickerPoll";
import { NavActivity } from "@modules/notifications/components/NavActivity";
import { XYZ_CMDK_EVENT } from "@/lib/command-search";
import { site } from "@/lib/site";
import type { PremiumOverview } from "../lib/overview";
import { IcFlame, IcTrophy, IcCert, IcLayers, IcBook, IcLive, IcPaths, IcBolt, IcCalendar, IcRocket, ChartThumb } from "./PremiumIcons";

type NavItem = { icon: React.ElementType; label: string; href?: string; extra?: "live" | "soon" };

const NAV: NavItem[] = [
  { icon: Home, label: "Overview", href: "/premium" },
  { icon: GraduationCap, label: "Academy", href: "/academy" },
  { icon: Users, label: "Community", href: "/community" },
  { icon: Radio, label: "Live Rooms", href: "/academy/live", extra: "live" },
  { icon: ChartNoAxesColumnIncreasing, label: "Research", href: "/academy/research" },
  { icon: Gem, label: "Airdrops", href: "/points" },
  { icon: Gift, label: "Rewards", extra: "soon" },
  { icon: FlaskConical, label: "XYZ Labs", extra: "soon" },
  { icon: MessageSquare, label: "Feedback", href: "/feedback" },
  { icon: Users, label: "Members", extra: "soon" },
];

const PATH_ICONS = [TrendingUp, Link2, Gem, BarChart3];
const PATH_TONES = ["p1", "p2", "p3", "p4"];

function Avatar({ name, image, className }: { name: string; image: string | null; className: string }) {
  return (
    <span className={`pm-avatar ${className}`}>
      {image ? <img src={image} alt="" /> : <b>{name.slice(0, 1).toUpperCase()}</b>}
    </span>
  );
}

function CardHead({ icon, title, href, link }: { icon: React.ReactNode; title: string; href?: string; link?: string }) {
  return (
    <div className="pm-card-head">
      <h3>{icon} {title}</h3>
      {href && link && (
        <Link href={href}>
          {link} <ArrowRight className="h-[1.0625rem] w-[1.0625rem]" strokeWidth={2.4} />
        </Link>
      )}
    </div>
  );
}

function Sidebar({ data, open, onClose }: { data: PremiumOverview; open: boolean; onClose: () => void }) {
  return (
    <aside className={`pm-side${open ? " pm-side-open" : ""}`} aria-label="Premium navigation">
      <div className="pm-brand">
        <img src="/logo.png" alt="XYZ Crypto" className="pm-brand-logo" />
        <div className="flex-1">
          <div className="pm-brand-name">XYZ Crypto</div>
          <div className="pm-brand-sub">PREMIUM <Crown className="h-[1.375rem] w-[1.375rem]" fill="currentColor" strokeWidth={1.5} /></div>
        </div>
        <button type="button" className="pm-drawer-close" onClick={onClose} aria-label="Close menu"><X /></button>
      </div>

      <nav className="pm-nav">
        {NAV.map(({ icon: Icon, label, href, extra }) => {
          const inner = (
            <>
              <Icon className="pm-nav-icon" strokeWidth={1.8} />
              <span className="flex-1">{label}</span>
              {extra === "live" && data.liveNow && <span className="pm-nav-dot" title="Live now" />}
              {extra === "soon" && <span className="pm-nav-new">Soon</span>}
            </>
          );
          if (!href) return <span key={label} className="pm-nav-item is-soon" aria-disabled="true">{inner}</span>;
          return (
            <Link key={label} href={href} onClick={onClose} className={href === "/premium" ? "pm-nav-item is-active" : "pm-nav-item"} aria-current={href === "/premium" ? "page" : undefined}>
              {inner}
            </Link>
          );
        })}
      </nav>

      <img src="/premium/swoosh-light.webp" alt="" className="pm-only-light pm-swoosh" />
      <div className="pm-promo">
        <div className="pm-promo-title"><Crown className="h-7 w-7" fill="currentColor" strokeWidth={1.5} /> XYZ Premium</div>
        <ul className="pm-only-light-block">
          {["Full Academy Access", "Exclusive Rewards", "Early Product Access", "Partner Benefits"].map((t) => (
            <li key={t}><Check className="pm-promo-check" strokeWidth={3.4} />{t}</li>
          ))}
        </ul>
        <p className="pm-only-dark-block pm-promo-text">Full access to Academy, Research, Rewards, Early Access and more.</p>
        <img src="/premium/promo-light.webp" alt="" className="pm-only-light pm-promo-img" />
        <svg viewBox="0 0 260 80" preserveAspectRatio="none" className="pm-promo-mtn" aria-hidden>
          <defs>
            <linearGradient id="pmGoldA" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff2b8" /><stop offset=".45" stopColor="#f2bf45" /><stop offset="1" stopColor="#9a6410" /></linearGradient>
            <linearGradient id="pmGoldB" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffe9a0" /><stop offset="1" stopColor="#b77a14" /></linearGradient>
          </defs>
          <g className="pm-mtn-dark">
            <path d="M0 80 L60 66 L120 58 L170 40 L205 12 L232 34 L260 26 L260 80Z" fill="url(#pmGoldA)" opacity=".55" />
            <path d="M40 80 L110 64 L170 52 L205 12 L220 46 L260 40 L260 80Z" fill="url(#pmGoldB)" opacity=".8" />
            <path d="M0 74 C 60 70, 130 62, 205 14" stroke="#ffe6a0" strokeWidth="1.2" fill="none" opacity=".9" />
          </g>
        </svg>
      </div>

      <div className="pm-me">
        <span className="pm-me-avatar"><Avatar name={data.user.name} image={data.user.image} className="h-full w-full" /><i /></span>
        <div className="min-w-0 flex-1 leading-tight">
          <div className="pm-me-name truncate">{data.user.firstName}</div>
          <div className="pm-me-role">Premium Member <Crown className="h-4 w-4 text-[#e8b23a]" fill="currentColor" /></div>
        </div>
        <Link href="/settings" aria-label="Settings" className="pm-me-settings"><Settings className="h-[1.625rem] w-[1.625rem]" strokeWidth={1.8} /></Link>
      </div>
    </aside>
  );
}

function Greeting({ firstName }: { firstName: string }) {
  // The reader's hour is a client-only signal: render a neutral greeting on the
  // server and through hydration, then switch (CLAUDE.md, hydration #418 rule).
  const hydrated = useHydrated();
  let word = "Welcome";
  if (hydrated) {
    const h = new Date().getHours();
    word = h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
  }
  return (
    <div className="pm-greet">
      <h1>{word}, <span className="pm-gold-text">{firstName}</span> 👋</h1>
      <p>Welcome back to XYZ Crypto Premium.</p>
    </div>
  );
}

function ThemeButton() {
  // The theme class is a client-only signal: assume the default (dark) through
  // hydration, then read the real class. `flip` re-renders after a toggle.
  const hydrated = useHydrated();
  const [, setFlip] = useState(0);
  const dark = hydrated ? document.documentElement.classList.contains("dark") : true;
  const toggle = () => {
    const next = document.documentElement.classList.toggle("dark");
    try {
      localStorage.setItem("theme", next ? "dark" : "light");
    } catch {
      /* storage blocked: the class still flips for this visit */
    }
    setFlip((n) => n + 1);
  };
  return (
    <button type="button" className="pm-icon-btn" onClick={toggle} aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}>
      {dark ? <Sun strokeWidth={1.9} /> : <Moon strokeWidth={1.9} />}
    </button>
  );
}

function Ticker() {
  const { coins } = useTickerPoll();
  const pick = ["BTC", "ETH", "SOL"].map((s) => coins?.find((c) => c.symbol.toUpperCase() === s)).filter(Boolean);
  return (
    <section className="pm-card pm-ticker" aria-label="Market prices">
      {pick.length === 0
        ? ["BTC", "ETH", "SOL"].map((s) => (
            <span key={s} className="pm-tick"><span className="pm-coin pm-coin-blank" /><b>{s}</b><b className="pm-tick-wait">…</b><i className="pm-tsep" /></span>
          ))
        : pick.map((c) => (
            <span key={c!.symbol} className="pm-tick">
              <img src={c!.image} alt="" className="pm-coin" />
              <b>{c!.symbol.toUpperCase()}</b>
              <b>${c!.price.toLocaleString("en-US", { maximumFractionDigits: c!.price < 1000 ? 2 : 0 })}</b>
              <em className={c!.change < 0 ? "is-down" : ""}>{c!.change >= 0 ? "+" : ""}{c!.change.toFixed(2)}%</em>
              <i className="pm-tsep" />
            </span>
          ))}
      <Link href="/markets" className="pm-mcap">Markets <ArrowUpRight className="h-[1.125rem] w-[1.125rem]" strokeWidth={2.2} /></Link>
    </section>
  );
}

export function PremiumDashboard({ data }: { data: PremiumOverview }) {
  const [menu, setMenu] = useState(false);
  const openSearch = () => window.dispatchEvent(new Event(XYZ_CMDK_EVENT));
  const lesson = data.continueLesson;
  const session = data.nextSession;
  const nextXp = data.xp.next;

  return (
    <div className="pm-root pm-page">
      <Sidebar data={data} open={menu} onClose={() => setMenu(false)} />
      {menu && <button type="button" className="pm-scrim" aria-label="Close menu" onClick={() => setMenu(false)} />}

      <div className="pm-main">
        <header className="pm-top">
          <button type="button" className="pm-menu-btn" onClick={() => setMenu(true)} aria-label="Open menu"><Menu /></button>
          <Greeting firstName={data.user.firstName} />
          <button type="button" className="pm-search" onClick={openSearch}>
            <Search className="h-6 w-6" strokeWidth={2.2} />
            <span>Search lessons, discussions, projects, traders...</span>
            <kbd>⌘ K</kbd>
          </button>
          <span className="pm-chip" title="Learning streak"><IcFlame className="h-[1.375rem] w-[1.375rem]" /> {data.streak.days} {data.streak.days === 1 ? "Day" : "Days"}</span>
          <span className="pm-activity"><NavActivity /></span>
          <Link href="/academy/live" className="pm-icon-btn" aria-label="Live schedule"><CalendarDays strokeWidth={1.9} /></Link>
          <ThemeButton />
          <Link href="/settings" className="pm-top-me" aria-label="Account settings"><Avatar name={data.user.name} image={data.user.image} className="h-full w-full" /></Link>
        </header>

        <div className="pm-grid">
          <div className="pm-col">
            <Ticker />

            <section className="pm-hero">
              <img src="/premium/hero-light.webp" alt="" className="pm-only-light pm-hero-art" />
              <img src="/premium/hero-dark.webp" alt="" className="pm-only-dark pm-hero-art" />
              <div className="pm-hero-body">
                <div className="pm-eyebrow"><Crown className="h-[1.625rem] w-[1.625rem]" fill="currentColor" strokeWidth={1.3} /> XYZ CRYPTO PREMIUM</div>
                <h2>Learn · Research · Trade · <span className="pm-gold-text">Earn</span></h2>
                <p>A complete Web3 hub to level up your trading, on-chain research and airdrop journey, with a premium community.</p>
                <div className="pm-hero-cta">
                  <Link href={lesson?.href ?? "/academy"} className="pm-btn pm-btn-primary"><Play className="h-[1.375rem] w-[1.375rem]" strokeWidth={2.2} /> Continue Learning</Link>
                  <Link href="/community" className="pm-btn pm-btn-outline"><Users className="h-[1.375rem] w-[1.375rem]" strokeWidth={2.2} /> Explore Community</Link>
                </div>
              </div>
            </section>

            <div className="pm-stats">
              <section className="pm-card pm-stat s1">
                <IcFlame className="pm-stat-svg" /><i className="pm-stat-div" />
                <div>
                  <div className="pm-stat-label">Learning Streak</div>
                  <div className="pm-stat-value">{data.streak.days} {data.streak.days === 1 ? "Day" : "Days"} {data.streak.best > 0 && <span className="pm-delta" title="Best streak">Best {data.streak.best}</span>}</div>
                </div>
              </section>
              <section className="pm-card pm-stat s2">
                <IcLayers className="pm-stat-svg" /><i className="pm-stat-div" />
                <div className="min-w-0 flex-1">
                  <div className="pm-stat-label">Academy Progress</div>
                  <div className="pm-stat-value">{data.academy.percent}% <span className="pm-bar pm-bar-sm" role="progressbar" aria-valuenow={data.academy.percent} aria-valuemin={0} aria-valuemax={100}><i style={{ width: `${data.academy.percent}%` }} /></span></div>
                </div>
              </section>
              <section className="pm-card pm-stat s3">
                <IcTrophy className="pm-stat-svg" /><i className="pm-stat-div" />
                <div>
                  <div className="pm-stat-label">Community XP</div>
                  <div className="pm-stat-value">{data.xp.community.toLocaleString("en-US")} XP</div>
                </div>
              </section>
              <section className="pm-card pm-stat s4">
                <IcCert className="pm-stat-svg" /><i className="pm-stat-div" />
                <div>
                  <div className="pm-stat-label">Certificates</div>
                  <div className="pm-stat-value">{String(data.certificates).padStart(2, "0")}</div>
                </div>
              </section>
            </div>

            <div className="pm-row pm-row-1">
              <section className="pm-card pm-pad">
                <CardHead icon={<IcBook className="pm-head-art" />} title="Continue Learning" href="/academy" link="View All" />
                {lesson ? (
                  <div className="pm-learn">
                    <Link href={lesson.href} aria-label={`Open ${lesson.moduleTitle}`}><ChartThumb className="pm-thumb" label={lesson.categoryTitle} /></Link>
                    <div className="min-w-0 flex-1">
                      <div className="pm-learn-title truncate">{lesson.categoryTitle}</div>
                      <div className="pm-learn-sub">Lesson {lesson.index} of {lesson.count} &nbsp;•&nbsp; {lesson.moduleTitle}</div>
                      <div className="pm-learn-prog"><span className="pm-bar"><i style={{ width: `${lesson.percent}%` }} /></span><b>{lesson.percent}%</b></div>
                      <Link href={lesson.href} className="pm-btn pm-btn-gold"><Play className="h-5 w-5" strokeWidth={2.4} /> {lesson.index > 1 ? "Resume Lesson" : "Start Lesson"}</Link>
                    </div>
                  </div>
                ) : (
                  <div className="pm-empty">
                    <BookOpenCheck />
                    <p>{data.academy.total ? "Every lesson is complete. Great work." : "Lessons are on the way."}</p>
                    <Link href="/academy/certificates" className="pm-btn pm-btn-gold">View certificates</Link>
                  </div>
                )}
              </section>

              <section className="pm-card pm-pad pm-live">
                <img src="/premium/livewave-light.webp" alt="" className="pm-only-light pm-livewave-img" />
                <img src="/premium/mic-dark.webp" alt="" className="pm-only-dark pm-mic" />
                <CardHead icon={<IcLive className="pm-head-art" />} title="Next Live Session" href="/academy/live" link="View Schedule" />
                {session ? (
                  <div className="pm-live-body">
                    <div className="pm-date"><span>{session.month}</span><b>{session.day}</b></div>
                    <div className="min-w-0 flex-1">
                      <div className="pm-live-title truncate">{session.title}</div>
                      <div className="pm-live-meta"><Clock strokeWidth={2.2} /> {session.live ? "Live now" : session.when}</div>
                      <div className="pm-live-meta-row">
                        <span className="pm-live-meta"><Users strokeWidth={2.2} /> {session.attending} attending</span>
                        <Link href={session.href} className="pm-btn pm-btn-gold pm-only-light-flex">{session.live ? "Join Now" : "View Session"}</Link>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="pm-empty pm-empty-live">
                    <p>No live session is scheduled yet. New ones show up here first.</p>
                  </div>
                )}
              </section>
            </div>

            <div className="pm-row pm-row-2">
              <section className="pm-card pm-pad">
                <CardHead icon={<IcPaths className="pm-head-art" />} title="Your Learning Paths" href="/academy" link="View All" />
                <div className="pm-paths">
                  {data.paths.map((p, i) => {
                    const Icon = PATH_ICONS[i % PATH_ICONS.length];
                    return (
                      <Link key={p.href} href={p.href} className={`pm-path ${PATH_TONES[i % PATH_TONES.length]}`}>
                        <Icon className="pm-path-icon" strokeWidth={2.4} />
                        <div className="pm-path-title">{p.title}</div>
                        <div className="pm-path-sub">{p.lessons} {p.lessons === 1 ? "Lesson" : "Lessons"}</div>
                      </Link>
                    );
                  })}
                </div>
              </section>
              <section className="pm-card pm-pad">
                <CardHead icon={<IcBolt className="pm-head-art" />} title="Quick Access" />
                <div className="pm-quick">
                  <Link href="/academy" className="pm-q q1"><GraduationCap className="pm-q-icon" strokeWidth={2} /><span>Academy</span></Link>
                  <Link href="/community" className="pm-q q2"><Users className="pm-q-icon" strokeWidth={2} /><span>Community</span></Link>
                  <Link href="/points" className="pm-q q3"><Gem className="pm-q-icon" strokeWidth={2} /><span>Airdrops</span></Link>
                  <span className="pm-q q4 is-soon" aria-disabled="true" title="Coming soon"><Gift className="pm-q-icon" strokeWidth={2} /><span>Rewards</span></span>
                  <span className="pm-q q5 is-soon" aria-disabled="true" title="Coming soon"><FlaskConical className="pm-q-icon" strokeWidth={2} /><span>XYZ Labs</span></span>
                  <button type="button" className="pm-q q6" onClick={openSearch}><LayoutGrid className="pm-q-icon" strokeWidth={2} /><span>More</span></button>
                </div>
              </section>
            </div>
          </div>

          <div className="pm-rail">
            <section className="pm-card pm-profile">
              <img src="/premium/profilecorner-light.webp" alt="" className="pm-only-light pm-profile-img" />
              <div className="flex items-center gap-[0.875rem]">
                <span className="pm-profile-avatar"><Avatar name={data.user.name} image={data.user.image} className="h-full w-full" /></span>
                <div className="min-w-0">
                  <div className="pm-profile-name truncate">{data.user.firstName} <Crown className="pm-only-light h-[1.5rem] w-[1.5rem] text-[#e8b23a]" fill="currentColor" strokeWidth={1.3} /></div>
                  <div className="pm-profile-role">Premium Member <Crown className="pm-only-dark h-4 w-4 text-[#e8b23a]" fill="currentColor" strokeWidth={1.3} /></div>
                </div>
              </div>
              <div className="pm-level">
                <b>Level {data.xp.level}</b>
                <span>{nextXp == null ? `${data.xp.academy.toLocaleString("en-US")} XP · Max` : `${data.xp.academy.toLocaleString("en-US")} / ${nextXp.toLocaleString("en-US")} XP`}</span>
              </div>
              <span className="pm-bar pm-bar-lg"><i style={{ width: `${Math.round(data.xp.progress * 100)}%` }} /></span>
            </section>

            <section className="pm-card pm-pad-s">
              <div className="pm-rail-head">
                <h3><IcFlame className="h-[1.625rem] w-[1.625rem]" /> Your Streak</h3>
                <Link href="/academy">View <ArrowRight className="h-[1.125rem] w-[1.125rem]" strokeWidth={2.4} /></Link>
              </div>
              <div className="pm-week">
                {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d, i) => {
                  const s = data.streak.week[i];
                  return (
                    <div key={d}>
                      <span>{d}</span>
                      <i className={s === "done" ? "done" : s === "today" ? "today" : "todo"} title={s}>
                        {s === "done" && <Check strokeWidth={3.5} />}
                      </i>
                    </div>
                  );
                })}
              </div>
            </section>

            <section className="pm-card pm-pad-s pm-events-card">
              <div className="pm-rail-head">
                <h3><IcCalendar className="pm-rail-art" /> Upcoming Events</h3>
                <Link href="/academy/live" className="pm-small">View All <ArrowRight className="h-4 w-4" strokeWidth={2.4} /></Link>
              </div>
              {data.events.length ? (
                <ul className="pm-events">
                  {data.events.map((e) => (
                    <li key={e.id}>
                      <span className="pm-event-icon"><Play strokeWidth={2} /></span>
                      <Link href={e.href} className="min-w-0"><b className="truncate">{e.title}</b><span>{e.live ? "Live now" : e.when}</span></Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="pm-empty-text">No upcoming events yet. Live sessions and community calls appear here.</p>
              )}
            </section>

            <section className="pm-labs">
              <img src="/premium/labs-light.webp" alt="" className="pm-only-light pm-labs-img" />
              <img src="/premium/labs-dark.webp" alt="" className="pm-only-dark pm-labs-img-dark" />
              <div className="pm-labs-head">
                <IcRocket className="pm-labs-rocket-svg" />
                <span>XYZ Labs · <em>Early Access</em></span>
              </div>
              <p>Be the first to try our upcoming products and features.</p>
              <a href={site.socials.telegram} target="_blank" rel="noopener noreferrer" className="pm-labs-btn">Follow Updates <ArrowRight className="h-[1.375rem] w-[1.375rem]" strokeWidth={2.6} /></a>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
