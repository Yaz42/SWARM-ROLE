"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Fuel, PieChart, TrendingUp, TrendingDown } from "lucide-react";
import type { PremiumOverview } from "../lib/overview";
import { useGlobalMarket } from "../lib/useGlobalMarket";
import { Icon3D } from "./Icon3D";

// The row that replaces Learning Paths and Quick Access once onboarding has
// started: three cards built only from real data - the member's own goal and
// week, and the market's mood.

const DAYS = ["M", "T", "W", "T", "F", "S", "S"];
const st = (i: number) => ({ "--i": i }) as React.CSSProperties;

export function Head({ icon, title, href, link }: { icon: React.ReactNode; title: string; href?: string; link?: string }) {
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

const GOALS = [20, 50, 100, 150] as const; // Academy DAILY_GOALS

export function GoalCard({ goal }: { goal: PremiumOverview["goal"] }) {
  const router = useRouter();
  const [target, setTarget] = useState(goal.target);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const pct = target > 0 ? Math.min(1, goal.today / target) : 0;
  const r = 42;
  const c = 2 * Math.PI * r;
  const met = goal.today >= target;
  const save = async (n: number) => {
    const prev = target;
    setTarget(n);
    setEditing(false);
    setSaving(true);
    const res = await fetch("/api/academy/me", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ dailyGoal: n }) }).catch(() => null);
    setSaving(false);
    if (!res?.ok) setTarget(prev);
    else router.refresh();
  };
  return (
    <section className="pm-card pm-pad pm-insight pm-enter" style={st(3)}>
      <div className="pm-card-head">
        <h3><Icon3D kind="trophy" tone="gold" className="pm-head-art" /> Today&apos;s Goal</h3>
        <button type="button" className="pm-link-btn" onClick={() => setEditing((v) => !v)} aria-expanded={editing}>
          {editing ? "Done" : "Edit goal"}
        </button>
      </div>
      {editing ? (
        <div className="pm-goal-edit">
          <p>XP to earn each day. Lessons and quizzes count.</p>
          <div className="pm-seg pm-goal-seg" role="radiogroup" aria-label="Daily XP goal">
            {GOALS.map((g) => (
              <button key={g} type="button" role="radio" aria-checked={target === g} className={target === g ? "is-on" : ""} onClick={() => save(g)}>
                {g}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="pm-goal">
          <svg viewBox="0 0 100 100" className="pm-goal-ring" role="img" aria-label={`${goal.today} of ${target} XP today`}>
            <circle cx="50" cy="50" r={r} className="pm-goal-track" />
            <circle cx="50" cy="50" r={r} className="pm-goal-fill" strokeDasharray={c} strokeDashoffset={c * (1 - pct)} />
            <text x="50" y="47" textAnchor="middle" className="pm-goal-num">{Math.round(pct * 100)}%</text>
            <text x="50" y="62" textAnchor="middle" className="pm-goal-sub">of goal</text>
          </svg>
          <div className="min-w-0">
            <div className="pm-goal-xp"><b>{goal.today}</b> / {target} XP{saving ? " …" : ""}</div>
            <p className="pm-goal-note">{met ? "Goal met for today. Nice work." : `${target - goal.today} XP to go. One quick lesson usually does it.`}</p>
            {!met && <Link href="/premium/academy" className="pm-link-btn">Start a lesson <ArrowRight className="h-4 w-4" /></Link>}
          </div>
        </div>
      )}
    </section>
  );
}

function fgTone(v: number) {
  return v < 25 ? "extreme-fear" : v < 45 ? "fear" : v <= 55 ? "neutral" : v <= 75 ? "greed" : "extreme-greed";
}

export function PulseCard() {
  const m = useGlobalMarket();
  const fg = m?.fearGreed ?? null;
  // Needle angle for a 180deg gauge: -90 (fear) to +90 (greed).
  const angle = fg ? -90 + (Math.max(0, Math.min(100, fg.value)) / 100) * 180 : -90;
  return (
    <section className="pm-card pm-pad pm-insight pm-enter" style={st(9)} id="pulse">
      <Head icon={<Icon3D kind="live" tone="fire" className="pm-head-art" />} title="Market Pulse" />
      <div className="pm-pulse">
        <div className="pm-fg">
          <svg viewBox="0 0 120 70" className="pm-fg-gauge" role="img" aria-label={fg ? `Fear and Greed ${fg.value}, ${fg.label}` : "Fear and Greed loading"}>
            <defs>
              <linearGradient id="pmFgGrad" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0" stopColor="#e5484d" />
                <stop offset=".35" stopColor="#f5a524" />
                <stop offset=".5" stopColor="#e8c547" />
                <stop offset=".7" stopColor="#8bd46a" />
                <stop offset="1" stopColor="#17b26a" />
              </linearGradient>
            </defs>
            <path d="M10 62 A50 50 0 0 1 110 62" fill="none" stroke="url(#pmFgGrad)" strokeWidth="10" strokeLinecap="round" />
            <g style={{ transform: `rotate(${angle}deg)`, transformOrigin: "60px 62px" }} className="pm-fg-needle">
              <line x1="60" y1="62" x2="60" y2="22" strokeWidth="3" strokeLinecap="round" />
              <circle cx="60" cy="62" r="5" />
            </g>
          </svg>
          <div className={`pm-fg-value ${fg ? fgTone(fg.value) : ""}`}>
            <b>{fg ? fg.value : "–"}</b>
            <span>{fg ? fg.label : "Fear & Greed"}</span>
          </div>
        </div>
        <ul className="pm-pulse-stats">
          <li>
            {m && m.mcapChange24h < 0 ? <TrendingDown className="is-down" /> : <TrendingUp />}
            <span>Market 24h</span>
            <b className={m && m.mcapChange24h < 0 ? "is-down" : "is-up"}>{m ? `${m.mcapChange24h >= 0 ? "+" : ""}${m.mcapChange24h.toFixed(2)}%` : "…"}</b>
          </li>
          <li>
            <PieChart />
            <span>BTC dom.</span>
            <b>{m ? `${m.btcDominance.toFixed(1)}%` : "…"}</b>
          </li>
          <li>
            <Fuel />
            <span>ETH gas</span>
            <b>{m?.gasGwei != null ? `${m.gasGwei < 1 ? m.gasGwei.toFixed(2) : Math.round(m.gasGwei)} gwei` : m ? "–" : "…"}</b>
          </li>
        </ul>
      </div>
    </section>
  );
}

export function WeekCard({ week }: { week: PremiumOverview["week"] }) {
  const max = Math.max(1, ...week.xpByDay);
  return (
    <section className="pm-card pm-pad pm-insight pm-enter" style={st(10)}>
      <Head icon={<Icon3D kind="paths" tone="amber" className="pm-head-art" />} title="Your Week" />
      <div className="pm-week-stats">
        <div><b>{week.xp.toLocaleString("en-US")}</b><span>XP earned</span></div>
        <div><b>{week.lessons}</b><span>{week.lessons === 1 ? "Lesson" : "Lessons"}</span></div>
        <div><b>{week.activeDays}/7</b><span>Active days</span></div>
      </div>
      <div className="pm-week-bars" role="img" aria-label={`XP per day this week: ${week.xpByDay.join(", ")}`}>
        {week.xpByDay.map((x, i) => (
          <div key={i}>
            <span className="pm-week-bar"><i style={{ height: `${Math.max(x > 0 ? 8 : 0, (x / max) * 100)}%`, ...st(i) }} /></span>
            <small>{DAYS[i]}</small>
          </div>
        ))}
      </div>
    </section>
  );
}

