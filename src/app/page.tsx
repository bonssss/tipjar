import Link from "next/link";
import { LandingFooter } from "@/components/landing/LandingFooter";
import { LandingNavbar } from "@/components/landing/LandingNavbar";
import { HeroStage } from "@/components/landing/HeroStage";
import { Azmari } from "@/components/shared/azmari";
import { NoteStrip } from "@/components/shared/notes";
import { Avatar } from "@/components/ui/avatar";
import { buttonVariants } from "@/components/ui/button";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatCurrency } from "@/lib/utils";

async function getFeaturedCreators() {
  return db.profile.findMany({
    where: { featured: true },
    select: {
      username: true,
      displayName: true,
      avatarUrl: true,
      bio: true,
      user: {
        select: { goals: { where: { status: "ACTIVE" }, orderBy: { createdAt: "desc" }, take: 1 } },
      },
    },
    take: 3,
  });
}

const STEPS = [
  {
    title: "Make your page",
    body: "Pick a username, say what you do, and choose the notes people can tap.",
    note: "#ffc21a",
    tilt: "lg:-rotate-2",
  },
  {
    title: "Show it around",
    body: "Send the link, put it in your bio, or print the QR code for your counter, stage or taxi.",
    note: "#2fc9b0",
    tilt: "lg:translate-y-8 lg:rotate-1",
  },
  {
    title: "Get noticed",
    body: "People pay with Telebirr, CBE Birr or a card. You see the tip, the name and the message.",
    note: "#b79bff",
    tilt: "lg:-translate-y-1 lg:rotate-3",
  },
];

const THANKS = [
  { word: "አመሰግናለሁ", lang: "am", name: "Amharic" },
  { word: "Galatoomaa", lang: "om", name: "Afaan Oromoo" },
  { word: "የቐንየለይ", lang: "ti", name: "Tigrinya" },
];

const ANSWERS = [
  ["Who handles the payment?", "Chapa. People pay on Chapa's own page, so card and wallet details never touch Tiply."],
  ["When does a tip count?", "Only after Chapa confirms it, for the right amount. Unfinished payments never show up in your balance."],
  ["How do I get it out?", "Add a Telebirr, CBE Birr or bank account, then request a payout of your balance from the dashboard."],
  ["Can people stay anonymous?", "Yes, if you allow it. Their name and email are left off the tip."],
];

export default async function HomePage() {
  const [session, creators] = await Promise.all([
    getSession(),
    // This section is optional, so a database problem shouldn't take the home page down
    getFeaturedCreators().catch((err) => {
      console.error("Featured creators unavailable:", err instanceof Error ? err.message : err);
      return [];
    }),
  ]);
  const start = session ? "/dashboard" : "/register";
  const startLabel = session ? "Open your dashboard" : "Get your page";

  return (
    <>
      <LandingNavbar signedIn={!!session} />
      <main>
        <HeroStage startHref={start} startLabel={startLabel} />

        <section className="bg-strip text-strip-foreground">
          <h2 className="sr-only">Thank you, in three languages</h2>
          <ul className="mx-auto flex max-w-[82rem] flex-wrap items-end justify-between gap-x-12 gap-y-6 px-5 py-10 sm:px-8">
            {THANKS.map((t) => (
              <li key={t.lang}>
                <p lang={t.lang} className="font-display text-[clamp(2rem,3.9vw,3.4rem)] leading-tight font-black">
                  {t.word}
                </p>
                <p className="opacity-80">Thank you, in {t.name}</p>
              </li>
            ))}
          </ul>
        </section>

        <section id="how" className="overflow-hidden bg-wall text-poster">
          <div className="mx-auto max-w-[82rem] px-5 py-20 sm:px-8 lg:pt-24 lg:pb-32">
            <h2 className="max-w-[16ch] text-4xl sm:text-6xl">From good at it to paid for it</h2>
            <ol className="mt-14 grid gap-5 lg:grid-cols-3 lg:gap-6">
              {STEPS.map((step) => (
                <li
                  key={step.title}
                  className={`note flex min-h-60 flex-col justify-between rounded-xl p-8 ${step.tilt}`}
                  style={{ "--note": step.note } as React.CSSProperties}
                >
                  <h3 className="text-3xl">{step.title}</h3>
                  <p className="mt-8 max-w-[32ch] text-lg leading-snug font-semibold">{step.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {creators.length > 0 && (
          <section className="bg-wall-violet text-poster">
            <div className="mx-auto max-w-[82rem] px-5 py-20 sm:px-8">
              <h2 className="text-4xl sm:text-6xl">On stage tonight</h2>
              <ul className="mt-12 grid gap-5 md:grid-cols-3">
                {creators.map((c) => {
                  const goal = c.user.goals[0];
                  return (
                    <li key={c.username}>
                      <Link
                        href={`/tip/${c.username}`}
                        className="flex h-full flex-col rounded-2xl bg-card p-6 text-card-foreground transition-transform hover:-translate-y-1.5"
                      >
                        <Avatar src={c.avatarUrl} name={c.displayName} className="size-24 bg-pink text-3xl text-ink" />
                        <h3 className="mt-5 text-2xl break-words">{c.displayName}</h3>
                        {c.bio && <p className="mt-3 line-clamp-3 leading-relaxed">{c.bio}</p>}
                        {goal && (
                          <div className="mt-auto pt-6">
                            <NoteStrip
                              value={Number(goal.currentAmount)}
                              max={Number(goal.targetAmount)}
                              label={`Progress toward ${goal.title}`}
                            />
                            <p className="mt-2">
                              <strong>{formatCurrency(Number(goal.currentAmount), goal.currency)}</strong> toward {goal.title}
                            </p>
                          </div>
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          </section>
        )}

        <section id="payouts" className="bg-card">
          <div className="mx-auto grid max-w-[82rem] gap-12 px-5 py-20 sm:px-8 lg:grid-cols-[1fr_1.4fr] lg:py-28">
            <h2 className="text-4xl sm:text-6xl">Where the money goes</h2>
            <dl className="grid gap-x-10 gap-y-10 sm:grid-cols-2">
              {ANSWERS.map(([q, a]) => (
                <div key={q}>
                  <dt className="font-display text-xl leading-snug">{q}</dt>
                  <dd className="mt-3 text-lg leading-relaxed text-muted-foreground">{a}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section className="overflow-hidden bg-wall-teal text-poster">
          <div className="mx-auto grid max-w-[82rem] items-end gap-6 px-5 pt-16 sm:px-8 md:grid-cols-[1.2fr_1fr]">
            <div className="self-center pb-4 md:pb-16">
              <h2 className="text-4xl sm:text-6xl">Somebody already wants to tip you</h2>
              <Link href={start} className={buttonVariants({ variant: "poster", size: "lg", className: "mt-9" })}>
                {startLabel}
              </Link>
            </div>
            <Azmari notes={[200, 500, 50, 100, 500, 50, 200, 50, 100, 500]} />
          </div>
        </section>
      </main>
      <LandingFooter />
    </>
  );
}
