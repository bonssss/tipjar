import { cache } from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { PublicTipPageClient } from "@/components/tip/PublicTipPageClient";
import { db } from "@/lib/db";
import { getAppUrl } from "@/lib/env";
import { parseAmounts } from "@/lib/utils";

interface Props {
  params: Promise<{ username: string }>;
  searchParams: Promise<{ amount?: string | string[] }>;
}

/** Exact match only. Showing anyone else here would send money to the wrong person. */
const getProfile = cache(async (raw: string) => {
  let username: string;
  try {
    username = decodeURIComponent(raw).trim().toLowerCase().replace(/^@/, "");
  } catch {
    return null;
  }
  return db.profile.findUnique({ where: { username }, include: { socialLinks: true } });
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const profile = await getProfile((await params).username);
  if (!profile) return { title: "Page not found" };
  const title = `Tip ${profile.displayName}`;
  const description = profile.bio || `Send ${profile.displayName} a tip on Tiply.`;
  return {
    title,
    description,
    openGraph: { title, description, images: profile.avatarUrl ? [profile.avatarUrl] : [] },
  };
}

export default async function PublicTipPage({ params, searchParams }: Props) {
  const profile = await getProfile((await params).username);
  if (!profile) notFound();

  const paid = { recipientId: profile.userId, status: "COMPLETED" };
  const [goal, tipCount, tips] = await Promise.all([
    db.goal.findFirst({
      where: { userId: profile.userId, status: "ACTIVE", currency: profile.currency },
      orderBy: { createdAt: "desc" },
    }),
    db.tip.count({ where: paid }),
    profile.showSupporterWall
      ? db.tip.findMany({ where: paid, orderBy: { createdAt: "desc" }, take: 12 })
      : [],
  ]);

  const links = [
    profile.website && { label: "Website", url: profile.website },
    profile.github && { label: "GitHub", url: `https://github.com/${profile.github}` },
    profile.twitter && { label: "X", url: `https://x.com/${profile.twitter}` },
    profile.linkedin && { label: "LinkedIn", url: `https://www.linkedin.com/in/${profile.linkedin}` },
    ...profile.socialLinks.map((l) => ({ label: l.label || l.platform, url: l.url })),
  ].filter((l): l is { label: string; url: string } => !!l && /^https?:\/\//i.test(l.url));

  const { amount } = await searchParams;
  const requested = typeof amount === "string" ? parseFloat(amount) : NaN;

  return (
    <PublicTipPageClient
      shareUrl={`${getAppUrl()}/tip/${profile.username}`}
      initialAmount={requested >= 1 && requested <= 100_000 ? requested : null}
      creator={{
        username: profile.username,
        displayName: profile.displayName,
        avatarUrl: profile.avatarUrl,
        bio: profile.bio,
        location: profile.location,
        thankYou: profile.customTipMessage,
        currency: profile.currency,
        amounts: parseAmounts(profile.suggestedAmounts),
        allowAnonymous: profile.allowAnonymous,
        links: links.filter((l, i) => links.findIndex((o) => o.url === l.url) === i),
        tipCount,
        goal: goal && {
          id: goal.id,
          title: goal.title,
          description: goal.description,
          target: Number(goal.targetAmount),
          current: Number(goal.currentAmount),
          deadline: goal.deadline?.toISOString() ?? null,
        },
        tips: tips.map((t) => ({
          id: t.id,
          name: t.isAnonymous ? "Someone kind" : t.supporterName || "Supporter",
          amount: Number(t.amount),
          currency: t.currency,
          message: t.message,
          when: t.createdAt.toISOString(),
        })),
      }}
    />
  );
}
