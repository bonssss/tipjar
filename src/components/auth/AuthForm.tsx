"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

export interface FormField extends React.InputHTMLAttributes<HTMLInputElement> {
  name: string;
  label: string;
  hint?: string;
}

type Result = { success: boolean; error?: string; message?: string };

/** One form for sign in, sign up and password pages. */
export function AuthForm({
  fields,
  submitLabel,
  busyLabel,
  action,
  onSuccess,
}: {
  fields: FormField[];
  submitLabel: string;
  busyLabel: string;
  action: (values: Record<string, string>) => Promise<Result>;
  onSuccess?: () => void;
}) {
  const [busy, setBusy] = React.useState(false);
  const [result, setResult] = React.useState<Result | null>(null);

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const values = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    setBusy(true);
    setResult(null);
    try {
      const res = await action(values);
      setResult(res);
      if (res.success && onSuccess) return onSuccess();
    } catch {
      setResult({ success: false, error: "We couldn't reach the server. Check your connection and try again." });
    }
    setBusy(false);
  };

  if (result?.success && result.message) {
    return (
      <p role="status" className="rounded-xl bg-success/12 p-4 font-semibold text-success">
        {result.message}
      </p>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      {fields.map(({ label, hint, ...input }) => (
        <Field key={input.name} label={label} hint={hint}>
          <Input required {...input} />
        </Field>
      ))}
      {result?.error && (
        <p role="alert" className="rounded-xl bg-destructive/12 p-3.5 font-semibold text-destructive">
          {result.error}
        </p>
      )}
      <Button type="submit" size="lg" disabled={busy} className="w-full">
        {busy ? busyLabel : submitLabel}
      </Button>
    </form>
  );
}
