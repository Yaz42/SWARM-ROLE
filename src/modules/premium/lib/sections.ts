// The premium area's own map. Every destination a member can reach from the
// dashboard lives under /premium: nothing here links back into the public site,
// because each of these is being built separately for Premium. Until a section
// ships, its route shows a "Coming soon" screen from this registry.
//
// Client-safe: no database, no server imports.

export type IconKind =
  | "home" | "academy" | "community" | "live" | "research" | "airdrops" | "rewards" | "labs" | "feedback" | "members"
  | "flame" | "trophy" | "cert" | "layers" | "book" | "paths" | "bolt" | "calendar" | "rocket" | "grid" | "settings";

export type Tone = "gold" | "fire" | "green" | "emerald" | "purple" | "blue" | "teal" | "amber" | "slate";

export type PremiumSection = {
  slug: string;
  label: string;
  icon: IconKind;
  tone: Tone;
  badge?: "live" | "new";
  title: string;
  blurb: string;
  planned: string[];
};

export const SECTIONS: PremiumSection[] = [
  {
    slug: "academy", label: "Academy", icon: "academy", tone: "teal",
    title: "Premium Academy",
    blurb: "A new learning space made for members: structured paths, deeper lessons and progress you can see.",
    planned: ["Guided learning paths from basics to pro", "Lesson player with notes and quizzes", "Certificates for every path you finish"],
  },
  {
    slug: "community", label: "Community", icon: "community", tone: "green",
    title: "Premium Community",
    blurb: "A members-only space with channels, threads and voice, built for real discussion.",
    planned: ["Topic channels and threads", "Member profiles and roles", "Moderated, spam-free conversations"],
  },
  {
    slug: "live", label: "Live Rooms", icon: "live", tone: "fire", badge: "live",
    title: "Live Rooms",
    blurb: "Join live sessions, AMAs and market walkthroughs with the team, and catch the replays.",
    planned: ["Live sessions with Q&A", "Reminders before every session", "Replays for members"],
  },
  {
    slug: "research", label: "Research", icon: "research", tone: "blue",
    title: "Premium Research",
    blurb: "Private reports, on-chain breakdowns and curated alpha for members only.",
    planned: ["Weekly market reports", "Project deep dives", "Saved reading list"],
  },
  {
    slug: "airdrops", label: "Airdrops", icon: "airdrops", tone: "emerald",
    title: "Airdrop Hub",
    blurb: "Track the airdrops worth your time, with steps, deadlines and your own progress.",
    planned: ["Curated airdrop list", "Step-by-step task tracking", "Deadline alerts"],
  },
  {
    slug: "rewards", label: "Rewards", icon: "rewards", tone: "amber",
    title: "Rewards",
    blurb: "Earn for learning and taking part, and redeem it for member perks.",
    planned: ["XP from every activity", "Member-only perks", "Seasonal leaderboards"],
  },
  {
    slug: "labs", label: "XYZ Labs", icon: "labs", tone: "purple", badge: "new",
    title: "XYZ Labs",
    blurb: "Try upcoming XYZ products first and shape them with your feedback.",
    planned: ["Early access to new tools", "Public roadmap", "Beta feedback channel"],
  },
  {
    slug: "feedback", label: "Feedback", icon: "feedback", tone: "slate",
    title: "Feedback",
    blurb: "Tell us what to build next. Every idea from members is read by the team.",
    planned: ["Suggest features", "Vote on ideas", "See what shipped"],
  },
  {
    slug: "members", label: "Members", icon: "members", tone: "blue",
    title: "Members",
    blurb: "Find and connect with other Premium members.",
    planned: ["Member directory", "Follow and message", "Badges and levels"],
  },
];

export const sectionBySlug = (slug: string) => SECTIONS.find((s) => s.slug === slug);
export const sectionHref = (slug: string) => `/premium/${slug}`;
