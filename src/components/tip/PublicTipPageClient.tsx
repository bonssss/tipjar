"use client";

import * as React from "react";
import Link from "next/link";
import { MapPin, QrCode } from "lucide-react";
import { createTipAction } from "@/actions/tips";
import { CopyButton } from "@/components/shared/copy-button";
import { NoteStrip, noteColor } from "@/components/shared/notes";
import { QRCodeDialog } from "@/components/shared/qr-code-dialog";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { TiplyLogo } from "@/components/shared/tiply-logo";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { CreatorPortrait } from "./CreatorPortrait";
import { cn, formatCurrency, formatDate, formatRelativeTime } from "@/lib/utils";

interface Creator {
  username: string;
  displayName: string;
  avatarUrl: string | null;
  bio: string | null;
  location: string | null;
  thankYou: string | null;
  currency: string;
  amounts: number[];
  allowAnonymous: boolean;
  links: { label: string; url: string }[];
  tipCount: number;
  goal: {
    id: string;
    title: string;
    description: string | null;
    target: number;
    current: number;
    deadline: string | null;
  } | null;
  tips: { id: string; name: string; amount: number; currency: string; message: string | null; when: string }[];
}

export function PublicTipPageClient({
  creator,
  shareUrl,
  initialAmount,
}: {
  creator: Creator;
  shareUrl: string;
  initialAmount: number | null;
}) {
  const { goal, currency } = creator;
  const [amount, setAmount] = React.useState(String(initialAmount ?? creator.amounts[1] ?? creator.amounts[0]));
  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [message, setMessage] = React.useState("");
  const [anonymous, setAnonymous] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [qrOpen, setQrOpen] = React.useState(false);

  const value = parseFloat(amount) || 0;
  const valid = value >= 1 && value <= 100_000;

  // The chosen note goes on the forehead, over the latest ones they already got
  const stuck = [...(valid ? [value] : []), ...creator.tips.map((t) => t.amount)].slice(0, 5);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!valid) return setError("Enter an amount between 1 and 100,000.");
    setError(null);
    setBusy(true);
    try {
      const res = await createTipAction({
        recipientUsername: creator.username,
        amount: value,
        supporterName: name,
        supporterEmail: email,
        message,
        isAnonymous: anonymous,
        goalId: goal?.id,
      });
      if (res.success) {
        window.location.assign(res.checkoutUrl);
        return; // stay busy while the browser leaves the page
      }
      setError(res.error);
    } catch {
      setError("We couldn't start the payment. Check your connection and try again.");
    }
    setBusy(false);
  };

  return (
    <div className="min-h-dvh">
      <div className="grid lg:min-h-dvh lg:grid-cols-[1.05fr_1fr]">
        <div className="bg-stage">
        <section className="flex flex-col overflow-hidden bg-stage text-poster lg:sticky lg:top-0 lg:h-dvh">
          <header className="flex h-18 shrink-0 items-center justify-between px-5 sm:px-8">
            <Link href="/" aria-label="Tiply home">
              <TiplyLogo />
            </Link>
            <div className="flex items-center gap-1 [&>button:not([role=switch])]:text-poster [&>button:not([role=switch])]:hover:bg-poster/10">
              <ThemeToggle className="mr-1" />
              <Button variant="ghost" size="icon" aria-label="Show QR code" onClick={() => setQrOpen(true)}>
                <QrCode className="size-5" />
              </Button>
              <CopyButton text={shareUrl} variant="ghost" compact />
            </div>
          </header>
          <div className="px-5 pt-3 sm:px-8">
            <h1 className="text-[clamp(2.2rem,4.4vw,3.9rem)] leading-[1.03] break-words">{creator.displayName}</h1>
            {creator.bio && (
              <p className="mt-4 max-w-[46ch] text-lg leading-snug font-medium whitespace-pre-line">{creator.bio}</p>
            )}
            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 font-bold">
              {creator.location && (
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="size-4" /> {creator.location}
                </span>
              )}
              {creator.links.map((l) => (
                <a
                  key={l.url}
                  href={l.url}
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                  className="capitalize underline decoration-2 underline-offset-4"
                >
                  {l.label}
                </a>
              ))}
            </div>
          </div>
          <CreatorPortrait src={creator.avatarUrl} notes={stuck} />
        </section>
        </div>

        <main className="min-w-0 bg-card">
          <div className="mx-auto max-w-xl px-5 py-10 sm:px-8 lg:py-14">
            {goal && (
              <section className="mb-10">
                <h2 className="text-xl">{goal.title}</h2>
                <NoteStrip
                  value={goal.current}
                  max={goal.target}
                  label={`Progress toward ${goal.title}`}
                  className="mt-4"
                />
                <p className="mt-3">
                  <strong>{formatCurrency(goal.current, currency)}</strong> of {formatCurrency(goal.target, currency)}
                  {goal.deadline && <span className="text-muted-foreground"> by {formatDate(goal.deadline)}</span>}
                </p>
                {goal.description && <p className="mt-1 text-muted-foreground">{goal.description}</p>}
              </section>
            )}

        <form onSubmit={submit}>
          <fieldset>
            <legend className="font-display text-3xl">Pick a note</legend>
            <div className="mt-4 grid grid-cols-2 gap-3">
              {creator.amounts.map((a) => {
                const selected = value === a;
                return (
                  <button
                    key={a}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setAmount(String(a))}
                    style={{ "--note": noteColor(a) } as React.CSSProperties}
                    className={cn(
                      "note h-22 cursor-pointer pr-8 font-display text-3xl transition-transform hover:-translate-y-0.5",
                      selected && "-rotate-2 outline-4 outline-offset-2 outline-foreground"
                    )}
                  >
                    {a.toLocaleString("en-US")}
                  </button>
                );
              })}
            </div>
            <div className="mt-4">
              <Field label={`Or any amount in ${currency}`}>
                <Input
                  type="number"
                  inputMode="decimal"
                  min={1}
                  max={100000}
                  step="0.01"
                  required
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                />
              </Field>
            </div>
          </fieldset>

          <div className="mt-6 space-y-4">
            <Field label="Leave a note (optional)">
              <Textarea maxLength={500} rows={3} value={message} onChange={(e) => setMessage(e.target.value)} />
            </Field>
            {!anonymous && (
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Your name (optional)">
                  <Input autoComplete="name" maxLength={60} value={name} onChange={(e) => setName(e.target.value)} />
                </Field>
                <Field label="Your email (optional)">
                  <Input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
                </Field>
              </div>
            )}
            {creator.allowAnonymous && (
              <label className="flex cursor-pointer items-center gap-3 py-1">
                <input
                  type="checkbox"
                  checked={anonymous}
                  onChange={(e) => setAnonymous(e.target.checked)}
                  className="size-5 accent-primary"
                />
                Tip without giving my name
              </label>
            )}
          </div>

          {error && (
            <p role="alert" className="mt-5 rounded-xl bg-destructive/12 p-3.5 font-semibold text-destructive">
              {error}
            </p>
          )}

          <Button type="submit" variant="tip" size="lg" disabled={busy || !valid} className="mt-6 h-16 w-full text-xl">
            {busy ? "Opening checkout…" : valid ? `Tip ${formatCurrency(value, currency)}` : "Enter an amount"}
          </Button>
          <p className="mt-4 text-center text-sm text-muted-foreground">
            You&apos;ll pay on Chapa&apos;s page with Telebirr, CBE Birr or a card. Chapa may add a small fee.
          </p>
        </form>

          </div>
        </main>
      </div>

      {creator.tips.length > 0 && (
        <section className="bg-wall text-poster">
          <div className="mx-auto max-w-[82rem] px-5 py-16 sm:px-8">
            <h2 className="text-4xl sm:text-5xl">
              {creator.tipCount === 1 ? "1 tip so far" : `${creator.tipCount.toLocaleString("en-US")} tips so far`}
            </h2>
            <ul className="mt-10 gap-5 sm:columns-2 lg:columns-3">
              {creator.tips.map((t) => (
                <li
                  key={t.id}
                  className="note mb-5 break-inside-avoid px-6 py-5"
                  style={{ "--note": noteColor(t.amount) } as React.CSSProperties}
                >
                  <p className="font-display text-2xl">{formatCurrency(t.amount, t.currency)}</p>
                  {t.message && <p className="mt-2 text-lg leading-snug font-medium break-words">{t.message}</p>}
                  <p className="mt-3 flex flex-wrap justify-between gap-x-3">
                    <span className="font-bold">{t.name}</span>
                    <span suppressHydrationWarning>{formatRelativeTime(t.when)}</span>
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <QRCodeDialog
        open={qrOpen}
        onOpenChange={setQrOpen}
        url={shareUrl}
        creatorName={creator.displayName}
        username={creator.username}
      />
    </div>
  );
}
