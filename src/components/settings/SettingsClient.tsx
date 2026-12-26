"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { changePasswordAction, deleteAccountAction, resendVerificationAction } from "@/actions/auth";
import { savePayoutAccountAction } from "@/actions/payouts";
import { updateNotificationsAction, updateTipSettingsAction } from "@/actions/profile";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Field } from "@/components/ui/field";
import { Input, Select } from "@/components/ui/input";
import { SwitchRow } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/toast";
import { PAYOUT_METHODS } from "@/lib/validations/profile";

type Result = { success: boolean; error?: string; message?: string };

/** Runs an action, reports the outcome, and tracks whether it's in progress. */
function useSave() {
  const toast = useToast();
  const [busy, setBusy] = React.useState(false);
  const save = async (action: () => Promise<Result>, done: string) => {
    setBusy(true);
    let ok = false;
    try {
      const res = await action();
      ok = res.success;
      toast(ok ? (res.message ?? done) : (res.error ?? "That didn't save. Try again."), ok ? "success" : "error");
    } catch {
      toast("We couldn't reach the server. Check your connection and try again.", "error");
    }
    setBusy(false);
    return ok;
  };
  return { busy, save };
}

function Section({ id, title, intro, children }: { id: string; title: string; intro?: string; children: React.ReactNode }) {
  return (
    <section id={id} className="grid gap-x-12 gap-y-5 border-t border-border py-10 first:border-0 first:pt-0 lg:grid-cols-[16rem_1fr]">
      <div>
        <h2 className="text-2xl font-bold">{title}</h2>
        {intro && <p className="mt-1 text-muted-foreground">{intro}</p>}
      </div>
      <div className="max-w-xl">{children}</div>
    </section>
  );
}

export interface SettingsProps {
  email: string;
  emailVerified: boolean;
  tips: { currency: "ETB" | "USD"; thankYou: string; amounts: string; allowAnonymous: boolean; showSupporterWall: boolean };
  payout: { method: string; accountName: string; accountNumber: string };
  notifications: { notifyTips: boolean; notifyGoals: boolean };
}

export function SettingsClient(props: SettingsProps) {
  return (
    <div className="px-4 py-8 sm:px-8">
      <TipSettings initial={props.tips} />
      <PayoutSettings initial={props.payout} />
      <Notifications initial={props.notifications} email={props.email} verified={props.emailVerified} />
      <PasswordSettings />
      <DeleteAccount />
    </div>
  );
}

function TipSettings({ initial }: { initial: SettingsProps["tips"] }) {
  const { busy, save } = useSave();
  const [form, setForm] = React.useState(initial);
  const set = (patch: Partial<typeof form>) => setForm((f) => ({ ...f, ...patch }));

  return (
    <Section id="tips" title="Your tip page" intro="What people see and choose from when they open your link.">
      <form
        className="space-y-5"
        onSubmit={(e) => {
          e.preventDefault();
          save(
            () =>
              updateTipSettingsAction({
                currency: form.currency,
                customTipMessage: form.thankYou || null,
                suggestedAmounts: form.amounts.split(/[,\s]+/).filter(Boolean).map(Number),
                allowAnonymous: form.allowAnonymous,
                showSupporterWall: form.showSupporterWall,
              }),
            "Tip page updated."
          );
        }}
      >
        <Field label="Amounts to offer" hint="Up to 6, separated by commas.">
          <Input required value={form.amounts} onChange={(e) => set({ amounts: e.target.value })} />
        </Field>
        <Field label="Currency" hint="Tips you already received stay in their own currency.">
          <Select value={form.currency} onChange={(e) => set({ currency: e.target.value as "ETB" | "USD" })}>
            <option value="ETB">Ethiopian birr (ETB)</option>
            <option value="USD">US dollar (USD)</option>
          </Select>
        </Field>
        <Field label="Thank-you message" hint="Shown on the receipt after someone tips.">
          <Textarea maxLength={300} rows={2} value={form.thankYou} onChange={(e) => set({ thankYou: e.target.value })} />
        </Field>
        <div>
          <SwitchRow
            label="Allow anonymous tips"
            checked={form.allowAnonymous}
            onCheckedChange={(v) => set({ allowAnonymous: v })}
          />
          <SwitchRow
            label="Show recent tips on my page"
            hint="Names, amounts and notes are public when this is on."
            checked={form.showSupporterWall}
            onCheckedChange={(v) => set({ showSupporterWall: v })}
          />
        </div>
        <Button type="submit" disabled={busy}>Save tip page</Button>
      </form>
    </Section>
  );
}

function PayoutSettings({ initial }: { initial: SettingsProps["payout"] }) {
  const { busy, save } = useSave();
  const [form, setForm] = React.useState({ ...initial, method: initial.method || PAYOUT_METHODS[0] });

  return (
    <Section id="payouts" title="Payout account" intro="Where your balance goes when you request a payout.">
      <form
        className="space-y-5"
        onSubmit={(e) => {
          e.preventDefault();
          save(() => savePayoutAccountAction(form), "Payout account saved.");
        }}
      >
        <Field label="Send to">
          <Select value={form.method} onChange={(e) => setForm({ ...form, method: e.target.value })}>
            {PAYOUT_METHODS.map((m) => (
              <option key={m}>{m}</option>
            ))}
          </Select>
        </Field>
        <Field label="Name on the account">
          <Input required value={form.accountName} onChange={(e) => setForm({ ...form, accountName: e.target.value })} />
        </Field>
        <Field label="Phone or account number" hint="Digits only. Check it twice: payouts can't be recalled.">
          <Input
            required
            inputMode="numeric"
            pattern="\d{9,20}"
            value={form.accountNumber}
            onChange={(e) => setForm({ ...form, accountNumber: e.target.value })}
          />
        </Field>
        <Button type="submit" disabled={busy}>Save payout account</Button>
      </form>
    </Section>
  );
}

function Notifications({
  initial,
  email,
  verified,
}: {
  initial: SettingsProps["notifications"];
  email: string;
  verified: boolean;
}) {
  const { busy, save } = useSave();
  const [form, setForm] = React.useState(initial);

  const change = async (patch: Partial<typeof form>) => {
    const next = { ...form, ...patch };
    setForm(next);
    if (!(await save(() => updateNotificationsAction(next), "Email preferences saved."))) setForm(form);
  };

  return (
    <Section id="emails" title="Emails" intro={`Sent to ${email}`}>
      {!verified && (
        <div className="mb-4 rounded-xl bg-warning/14 p-4">
          <p className="font-semibold">Your email isn&apos;t confirmed. You need this before requesting a payout.</p>
          <Button
            variant="outline"
            size="sm"
            className="mt-3"
            disabled={busy}
            onClick={() => save(resendVerificationAction, "Confirmation link sent.")}
          >
            Send a new link
          </Button>
        </div>
      )}
      <SwitchRow label="Someone tips me" checked={form.notifyTips} onCheckedChange={(v) => change({ notifyTips: v })} />
      <SwitchRow
        label="A goal is half funded or reached"
        checked={form.notifyGoals}
        onCheckedChange={(v) => change({ notifyGoals: v })}
      />
    </Section>
  );
}

function PasswordSettings() {
  const { busy, save } = useSave();
  return (
    <Section id="password" title="Password" intro="Changing it signs you out everywhere else.">
      <form
        className="space-y-5"
        onSubmit={async (e) => {
          e.preventDefault();
          const form = e.currentTarget;
          const values = Object.fromEntries(new FormData(form));
          if (await save(() => changePasswordAction(values), "Password changed.")) form.reset();
        }}
      >
        <Field label="Current password">
          <Input name="currentPassword" type="password" autoComplete="current-password" required />
        </Field>
        <Field label="New password" hint="At least 8 characters.">
          <Input name="newPassword" type="password" autoComplete="new-password" minLength={8} maxLength={72} required />
        </Field>
        <Field label="New password again">
          <Input name="confirmPassword" type="password" autoComplete="new-password" required />
        </Field>
        <Button type="submit" disabled={busy}>Change password</Button>
      </form>
    </Section>
  );
}

function DeleteAccount() {
  const router = useRouter();
  const { busy, save } = useSave();
  const [open, setOpen] = React.useState(false);
  return (
    <Section id="delete" title="Delete account">
      <p className="text-muted-foreground">
        Removes your page, goals and tip history. Request a payout first: any balance left is lost.
      </p>
      <Button variant="outline" className="mt-4 text-destructive" onClick={() => setOpen(true)}>
        Delete my account
      </Button>
      <Dialog
        open={open}
        onOpenChange={setOpen}
        title="Delete your account?"
        description="This can't be undone. Enter your password to confirm."
      >
        <form
          className="space-y-5"
          onSubmit={async (e) => {
            e.preventDefault();
            const password = new FormData(e.currentTarget).get("password");
            if (await save(() => deleteAccountAction(password), "Account deleted.")) router.push("/");
          }}
        >
          <Field label="Password">
            <Input name="password" type="password" autoComplete="current-password" required />
          </Field>
          <Button type="submit" variant="destructive" disabled={busy} className="w-full">
            Delete my account
          </Button>
        </form>
      </Dialog>
    </Section>
  );
}
