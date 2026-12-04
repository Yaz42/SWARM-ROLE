import { notFound } from "next/navigation";
import { getPremiumMember, getPremiumOverview, getShellData } from "@modules/premium/lib/overview";
import { PremiumOverview } from "@modules/premium/components/PremiumOverview";

// Personal, members-only page: rendered per request, never cached.
export const dynamic = "force-dynamic";

export default async function PremiumPage() {
  // Also checked in the layout; repeated so this page stays safe even if it is
  // ever moved out from under it. Both reads share one cached session lookup.
  const me = await getPremiumMember();
  if (!me) notFound();
  const [data, shell] = await Promise.all([getPremiumOverview(me.id), getShellData(me.id, me.isSuperAdmin, me.membership)]);
  return <PremiumOverview data={data} sessions={shell.sessions} user={shell.user} />;
}
