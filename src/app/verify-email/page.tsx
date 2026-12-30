import Link from "next/link";
import { AuthShell, authLink } from "@/components/auth/AuthShell";
import { VerifyEmailButton } from "@/components/auth/PasswordResetForms";

export const metadata = { title: "Confirm your email", robots: { index: false }, referrer: "no-referrer" as const };

export default async function VerifyEmailPage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams;
  return (
    <AuthShell title="Confirm your email" footer={<><Link href="/dashboard" className={authLink}>Go to your dashboard</Link></>}>
      <VerifyEmailButton token={token ?? ""} />
    </AuthShell>
  );
}
