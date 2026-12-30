"use client";

import { useRouter } from "next/navigation";
import { loginAction } from "@/actions/auth";
import { AuthForm } from "./AuthForm";

export function LoginForm() {
  const router = useRouter();
  return (
    <AuthForm
      submitLabel="Sign in"
      busyLabel="Signing in…"
      action={loginAction}
      onSuccess={() => router.push("/dashboard")}
      fields={[
        { name: "email", label: "Email", type: "email", autoComplete: "email" },
        { name: "password", label: "Password", type: "password", autoComplete: "current-password" },
      ]}
    />
  );
}
