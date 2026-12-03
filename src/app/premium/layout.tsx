import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Inter } from "next/font/google";
import { getSessionUser } from "@/lib/api";
import { canOpenPremium } from "@modules/premium/lib/overview-shared";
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
  if (!canOpenPremium(await getSessionUser())) return {};
  return { title: "Premium", robots: { index: false, follow: false, nocache: true } };
}

// The reference design's typeface: tighter and heavier than the site's Geist,
// scoped to this area only (premium.css reads --font-pm).
const inter = Inter({ subsets: ["latin"], style: ["normal", "italic"], variable: "--font-pm", display: "swap" });

export default async function PremiumLayout({ children }: { children: React.ReactNode }) {
  const me = await getSessionUser();
  if (!canOpenPremium(me)) notFound();
  return <div className={inter.variable}>{children}</div>;
}
