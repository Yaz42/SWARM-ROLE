import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Inter } from "next/font/google";
import { getPremiumMember, getShellData } from "@modules/premium/lib/overview";
import { PremiumShell } from "@modules/premium/components/PremiumShell";
import "./premium.css";

// The premium area is private. Anyone who is not a Premium member (or a Super
// Admin, who runs it) gets the site's ordinary 404: no teaser, no redirect, so
// the page does not reveal that anything is here. The check runs on the server
// before any premium markup is rendered, so nothing reaches a non-member's
// browser. It is also kept out of search engines and out of the sitemap.
//
// Metadata is gated too: a static `title: "Premium"` is sent in the head of the
// 404 a non-member gets, which says the page exists. A non-member gets the
// site's default metadata instead, so the head matches any other 404 exactly
// (calling notFound() here left the <title> empty, which is its own tell).
export async function generateMetadata(): Promise<Metadata> {
  if (!(await getPremiumMember())) return {};
  return { title: "Premium", robots: { index: false, follow: false, nocache: true } };
}

// The reference design's typeface, scoped to this area (premium.css reads
// --font-pm). Upright is preloaded; the italic is used by one headline only, so
// it loads without blocking first paint.
const inter = Inter({ subsets: ["latin"], variable: "--font-pm", display: "swap" });
const interItalic = Inter({ subsets: ["latin"], style: "italic", variable: "--font-pm-italic", display: "swap", preload: false });

export default async function PremiumLayout({ children }: { children: React.ReactNode }) {
  const me = await getPremiumMember();
  if (!me) notFound();
  const shell = await getShellData(me.id, me.isSuperAdmin, me.membership);
  return (
    <div className={`${inter.variable} ${interItalic.variable}`}>
      <PremiumShell data={shell}>{children}</PremiumShell>
    </div>
  );
}
