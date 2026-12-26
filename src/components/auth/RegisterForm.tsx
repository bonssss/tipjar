"use client";

import { useRouter } from "next/navigation";
import { registerAction } from "@/actions/auth";
import { AuthForm } from "./AuthForm";

export function RegisterForm() {
  const router = useRouter();
  return (
    <AuthForm
      submitLabel="Create my page"
      busyLabel="Creating your page…"
      action={registerAction}
      onSuccess={() => router.push("/dashboard")}
      fields={[
        { name: "name", label: "Name", autoComplete: "name", minLength: 2, maxLength: 60 },
        {
          name: "username",
          label: "Username",
          autoComplete: "username",
          autoCapitalize: "none",
          minLength: 3,
          maxLength: 30,
          pattern: "[a-zA-Z0-9_\\-]+",
          hint: "This is your link. Letters, numbers, hyphens and underscores.",
        },
        { name: "email", label: "Email", type: "email", autoComplete: "email" },
        {
          name: "password",
          label: "Password",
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
