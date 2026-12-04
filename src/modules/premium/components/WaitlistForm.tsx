"use client";

/* eslint-disable @next/next/no-img-element -- static logo from /public; next/image would add Vercel transfer for no gain (cost-check trap 3). */
import { useState } from "react";
import { Check, Crown, Loader2, Send, ShieldCheck } from "lucide-react";
import { EXPERIENCE, INTERESTS, SOURCES, waitlistSchema } from "../lib/waitlist";
import { Icon3D } from "./Icon3D";

type Prefill = { name: string; email: string } | null;

const PERKS = [
  { icon: "academy", tone: "teal", title: "Premium Academy", text: "Structured paths from basics to pro." },
  { icon: "research", tone: "blue", title: "Private research", text: "Reports and on-chain breakdowns." },
  { icon: "airdrops", tone: "emerald", title: "Airdrop hub", text: "Curated drops with step-by-step tasks." },
  { icon: "live", tone: "fire", title: "Live rooms", text: "Sessions and AMAs with the team." },
] as const;

function Field({ id, label, hint, error, children }: { id: string; label: string; hint?: string; error?: string; children: React.ReactNode }) {
  return (
    <div className="pm-w-field">
      <label htmlFor={id}>{label}</label>
      {children}
      {error ? <p className="pm-w-err" role="alert">{error}</p> : hint ? <p className="pm-w-hint">{hint}</p> : null}
    </div>
  );
}

export function WaitlistForm({ prefill, already }: { prefill: Prefill; already: boolean }) {
  const [name, setName] = useState(prefill?.name ?? "");
  const [email, setEmail] = useState(prefill?.email ?? "");
  const [telegram, setTelegram] = useState("");
  const [country, setCountry] = useState("");
  const [experience, setExperience] = useState("");
  const [interests, setInterests] = useState<string[]>([]);
  const [source, setSource] = useState("");
  const [reason, setReason] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">(already ? "done" : "idle");
  const [serverError, setServerError] = useState("");

  const toggle = (v: string) => setInterests((xs) => (xs.includes(v) ? xs.filter((x) => x !== v) : [...xs, v]));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const body = { name, email, telegram, country, experience, interests, source, reason, website };
    const parsed = waitlistSchema.safeParse(body);
    if (!parsed.success) {
      const next: Record<string, string> = {};
      for (const i of parsed.error.issues) {
        const k = String(i.path[0] ?? "form");
        if (!next[k]) next[k] = i.message;
      }
      setErrors(next);
      document.getElementById(`pm-w-${Object.keys(next)[0]}`)?.focus();
      return;
    }
    setErrors({});
    setState("sending");
    setServerError("");
    try {
      const res = await fetch("/api/premium/waitlist", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const d = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(d.error || "Could not send. Please try again.");
      setState("done");
    } catch (err) {
      setState("error");
      setServerError(err instanceof Error ? err.message : "Could not send. Please try again.");
    }
  };

  return (
    <div className="pm-root pm-page pm-wait">
      <div className="pm-wait-scroll">
        <div className="pm-wait-inner">
          <header className="pm-wait-hero pm-enter">
            <div className="pm-wait-brand">
              <img src="/logo.png" alt="XYZ Crypto" />
              <span>XYZ Crypto <b>PREMIUM <Crown fill="currentColor" strokeWidth={1.4} /></b></span>
            </div>
            <h1>Join the <span className="pm-gold-text">Premium</span> waitlist</h1>
            <p>Premium opens to members in small groups. Leave your details and the team will reach out to you on Telegram.</p>
            <ul className="pm-wait-perks">
              {PERKS.map((p, i) => (
                <li key={p.title} className="pm-enter" style={{ "--i": i + 1 } as React.CSSProperties}>
                  <Icon3D kind={p.icon} tone={p.tone} anim="float" className="pm-wait-perk-icon" />
                  <span><b>{p.title}</b><small>{p.text}</small></span>
                </li>
              ))}
            </ul>
          </header>

          <section className="pm-card pm-wait-card pm-enter" style={{ "--i": 2 } as React.CSSProperties} aria-live="polite">
            {state === "done" ? (
              <div className="pm-wait-done">
                <Icon3D kind="cert" tone="gold" anim="float" className="pm-wait-done-icon" />
                <h2>You are on the list</h2>
                <p>Thanks{name ? `, ${name.split(/\s+/)[0]}` : ""}. The team reviews every request and will message you on Telegram. Keep an eye on your Telegram messages.</p>
              </div>
            ) : (
              <form onSubmit={submit} noValidate>
                <h2>Your details</h2>
                <div className="pm-w-grid">
                  <Field id="pm-w-name" label="Full name" error={errors.name}>
                    <input id="pm-w-name" className="pm-input" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" maxLength={60} required />
                  </Field>
                  <Field id="pm-w-email" label="Email" error={errors.email}>
                    <input id="pm-w-email" className="pm-input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" maxLength={120} required />
                  </Field>
                  <Field id="pm-w-telegram" label="Telegram username" hint="We contact you here, for example @yourname." error={errors.telegram}>
                    <input id="pm-w-telegram" className="pm-input" value={telegram} onChange={(e) => setTelegram(e.target.value)} placeholder="@username" autoCapitalize="none" autoCorrect="off" spellCheck={false} maxLength={60} required />
                  </Field>
                  <Field id="pm-w-country" label="Country (optional)" error={errors.country}>
                    <input id="pm-w-country" className="pm-input" value={country} onChange={(e) => setCountry(e.target.value)} autoComplete="country-name" maxLength={60} />
                  </Field>
                </div>

                <fieldset className="pm-w-fieldset">
                  <legend>Your crypto experience</legend>
                  <div className="pm-w-options" id="pm-w-experience" tabIndex={-1}>
                    {EXPERIENCE.map((x) => (
                      <label key={x.v} className={`pm-w-option${experience === x.v ? " is-on" : ""}`}>
                        <input type="radio" name="experience" value={x.v} checked={experience === x.v} onChange={() => setExperience(x.v)} />
                        <b>{x.label}</b>
                        <small>{x.hint}</small>
                      </label>
                    ))}
                  </div>
                  {errors.experience && <p className="pm-w-err" role="alert">{errors.experience}</p>}
                </fieldset>

                <fieldset className="pm-w-fieldset">
                  <legend>What do you want from Premium?</legend>
                  <div className="pm-w-chips" id="pm-w-interests" tabIndex={-1}>
                    {INTERESTS.map((x) => (
                      <label key={x.v} className={`pm-w-chip${interests.includes(x.v) ? " is-on" : ""}`}>
                        <input type="checkbox" checked={interests.includes(x.v)} onChange={() => toggle(x.v)} />
                        {interests.includes(x.v) && <Check strokeWidth={3} />}
                        {x.label}
                      </label>
                    ))}
                  </div>
                  {errors.interests && <p className="pm-w-err" role="alert">{errors.interests}</p>}
                </fieldset>

                <div className="pm-w-grid">
                  <Field id="pm-w-source" label="Where did you hear about us? (optional)">
                    <select id="pm-w-source" className="pm-input" value={source} onChange={(e) => setSource(e.target.value)}>
                      <option value="">Choose one</option>
                      {SOURCES.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </Field>
                </div>
                <Field id="pm-w-reason" label="Why do you want to join? (optional)" error={errors.reason}>
                  <textarea id="pm-w-reason" className="pm-input pm-w-textarea" value={reason} onChange={(e) => setReason(e.target.value)} maxLength={500} rows={3} />
                </Field>

                <div className="pm-w-hp" aria-hidden="true">
                  <label htmlFor="pm-w-website">Website</label>
                  <input id="pm-w-website" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
                </div>

                {state === "error" && <p className="pm-w-err pm-w-server" role="alert">{serverError}</p>}
                <button type="submit" className="pm-btn pm-btn-primary pm-w-submit" disabled={state === "sending"}>
                  {state === "sending" ? <Loader2 className="h-5 w-5 animate-spin" /> : <Send className="h-5 w-5" />}
                  {state === "sending" ? "Sending…" : "Join the waitlist"}
                </button>
                <p className="pm-w-privacy"><ShieldCheck /> Your details are only seen by the XYZ Crypto team and used to contact you about Premium.</p>
              </form>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
