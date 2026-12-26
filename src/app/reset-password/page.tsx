import Link from "next/link";
import { AuthShell, authLink } from "@/components/auth/AuthShell";
import { ResetPasswordForm } from "@/components/auth/PasswordResetForms";

export const metadata = { title: "Choose a new password", robots: { index: false }, referrer: "no-referrer" as const };

export default async function ResetPasswordPage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams;
  return (
    <AuthShell title="Choose a new password" footer={<><Link href="/login" className={authLink}>Back to sign in</Link></>}>
      <ResetPasswordForm token={token ?? ""} />
    </AuthShell>
  );
}
