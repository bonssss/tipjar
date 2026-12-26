import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthShell, authLink } from "@/components/auth/AuthShell";
import { RegisterForm } from "@/components/auth/RegisterForm";
import { getSession } from "@/lib/auth";

export const metadata = { title: "Create your page" };

export default async function RegisterPage() {
  if (await getSession()) redirect("/dashboard");
  return (
    <AuthShell title="Get your page" intro="Free to set up. You can change everything later." footer={<>Already have one? <Link href="/login" className={authLink}>Sign in</Link><br />By signing up you agree to the <Link href="/terms" className={authLink}>terms</Link>.</>}>
      <RegisterForm />
    </AuthShell>
  );
}
