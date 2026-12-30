"use client";

import * as React from "react";
import { requestPasswordResetAction, resetPasswordAction, verifyEmailAction } from "@/actions/auth";
import { Button } from "@/components/ui/button";
import { AuthForm } from "./AuthForm";

export function ForgotPasswordForm() {
  return (
    <AuthForm
      submitLabel="Send reset link"
      busyLabel="Sending…"
      action={(v) => requestPasswordResetAction(v.email)}
      fields={[{ name: "email", label: "Email", type: "email", autoComplete: "email" }]}
    />
  );
}

export function ResetPasswordForm({ token }: { token: string }) {
  return (
    <AuthForm
      submitLabel="Change password"
      busyLabel="Changing…"
      action={(v) => resetPasswordAction({ token, password: v.password })}
      fields={[
        {
          name: "password",
          label: "New password",
          type: "password",
          autoComplete: "new-password",
          minLength: 8,
          maxLength: 72,
          hint: "At least 8 characters.",
        },
      ]}
    />
  );
}

/** A button rather than automatic: mail scanners open links and would use the token up. */
export function VerifyEmailButton({ token }: { token: string }) {
  const [busy, setBusy] = React.useState(false);
  const [result, setResult] = React.useState<{ success: boolean; error?: string; message?: string } | null>(null);
  if (result) {
    return (
      <p
        role="status"
        className={`rounded-xl p-4 font-semibold ${result.success ? "bg-success/12 text-success" : "bg-destructive/12 text-destructive"}`}
      >
        {result.message ?? result.error}
      </p>
    );
  }
  return (
    <Button
      size="lg"
      className="w-full"
      disabled={busy}
      onClick={async () => {
        setBusy(true);
        setResult(await verifyEmailAction(token));
      }}
    >
      {busy ? "Confirming…" : "Confirm my email"}
    </Button>
  );
}
