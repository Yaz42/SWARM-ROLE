import { notFound } from "next/navigation";
import { getSessionUser } from "@/lib/api";
import { canOpenPremium } from "@modules/premium/lib/overview-shared";
import { getPremiumOverview } from "@modules/premium/lib/overview";
import { PremiumDashboard } from "@modules/premium/components/PremiumDashboard";

// Personal, members-only page: rendered per request, never cached.
export const dynamic = "force-dynamic";

export default async function PremiumPage() {
  const me = await getSessionUser();
  // Also checked in the layout; repeated here so this page stays safe even if
  // it is ever moved out from under that layout.
  if (!me || !canOpenPremium(me)) notFound();
  const data = await getPremiumOverview(me.id);
  return <PremiumDashboard data={data} />;
}
