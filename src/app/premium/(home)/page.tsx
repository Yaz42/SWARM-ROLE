import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/api";
import { getPremiumMember, getPremiumOverview, getShellData } from "@modules/premium/lib/overview";
import { PremiumOverview } from "@modules/premium/components/PremiumOverview";
import { WaitlistForm } from "@modules/premium/components/WaitlistForm";

export async function generateMetadata(): Promise<Metadata> {
  if (await getPremiumMember()) return {};
  return { title: "Join the Premium waitlist", description: "Request access to XYZ Crypto Premium.", robots: { index: false, follow: false } };
}

// Personal: rendered per request, never cached.
export const dynamic = "force-dynamic";

export default async function PremiumPage() {
  const me = await getPremiumMember();
  if (!me) return <Waitlist />;
  const [data, shell] = await Promise.all([getPremiumOverview(me.id), getShellData(me.id, me.isSuperAdmin, me.membership)]);
  return <PremiumOverview data={data} sessions={shell.sessions} user={shell.user} />;
}

/** What a non-member sees: the waitlist form, prefilled when they are signed in. */
async function Waitlist() {
  const signedIn = await getSessionUser();
  if (!signedIn) return <WaitlistForm prefill={null} already={false} />;
  const [user, entry] = await Promise.all([
    prisma.user.findUnique({ where: { id: signedIn.id }, select: { name: true, email: true } }).catch(() => null),
    prisma.premiumWaitlist
      .findFirst({ where: { OR: [{ userId: signedIn.id }, { email: signedIn.email.toLowerCase() }] }, select: { id: true } })
      .catch(() => null),
  ]);
  return <WaitlistForm prefill={{ name: user?.name ?? "", email: user?.email ?? signedIn.email }} already={!!entry} />;
}
