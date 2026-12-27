import Link from "next/link";
import { Azmari } from "@/components/shared/azmari";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { TiplyLogo } from "@/components/shared/tiply-logo";

export function AuthShell({
  title,
  intro,
  children,
  footer,
}: {
  title: string;
  intro?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[1fr_1.1fr]">
      <main className="flex flex-col px-4 py-5 sm:px-10">
        <div className="flex items-center justify-between">
          <Link href="/" aria-label="Tiply home">
            <TiplyLogo />
          </Link>
          <ThemeToggle />
        </div>
        <div className="mx-auto my-auto w-full max-w-sm py-10">
          <h1 className="text-4xl">{title}</h1>
          {intro && <p className="mt-2 text-lg text-muted-foreground">{intro}</p>}
          <div className="mt-8">{children}</div>
          {footer && <p className="mt-6 text-muted-foreground">{footer}</p>}
        </div>
      </main>
      <aside className="relative hidden overflow-hidden bg-stage lg:block" aria-hidden="true">
        <div className="absolute top-1/2 left-1/2 aspect-square w-[92%] -translate-1/2 rounded-full bg-spot" />
        <p className="absolute inset-x-0 top-8 text-center font-display text-[min(6.6vw,6rem)] leading-none font-black text-poster" lang="am">
          አመሰግናለሁ
        </p>
        <Azmari notes={[100, 50, 200, 500, 50]} className="absolute bottom-0 left-1/2 max-h-[84%] -translate-x-1/2" />
      </aside>
    </div>
  );
}

export const authLink = "font-semibold text-primary underline-offset-4 hover:underline";
