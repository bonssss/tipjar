import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthShell, authLink } from "@/components/auth/AuthShell";
import { LoginForm } from "@/components/auth/LoginForm";
import { getSession } from "@/lib/auth";

export const metadata = { title: "Sign in" };

export default async function LoginPage() {
  if (await getSession()) redirect("/dashboard");
  return (
    <AuthShell title="Welcome back" footer={<>New here? <Link href="/register" className={authLink}>Get your page</Link><br /><Link href="/forgot-password" className={authLink}>Forgot your password?</Link></>}>
      <LoginForm />
    </AuthShell>
  );
}
