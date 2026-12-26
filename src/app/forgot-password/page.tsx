import Link from "next/link";
import { AuthShell, authLink } from "@/components/auth/AuthShell";
import { ForgotPasswordForm } from "@/components/auth/PasswordResetForms";

export const metadata = { title: "Reset your password" };

export default async function ForgotPasswordPage() {
  return (
    <AuthShell title="Forgot your password?" intro="We'll email you a link to choose a new one." footer={<><Link href="/login" className={authLink}>Back to sign in</Link></>}>
      <ForgotPasswordForm />
    </AuthShell>
  );
}
