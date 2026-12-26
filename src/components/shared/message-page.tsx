import Link from "next/link";
import { Azmari } from "./azmari";
import { TiplyLogo } from "./tiply-logo";

/** Full-page poster for empty, error and in-between states. */
export function MessagePage({
  title,
  children,
  actions,
}: {
  title: string;
  children: React.ReactNode;
  actions?: React.ReactNode;
}) {
  return (
    <main className="flex min-h-dvh flex-col overflow-hidden bg-pink text-ink">
      <Link href="/" aria-label="Tiply home" className="self-start p-5 sm:px-8">
        <TiplyLogo />
      </Link>
      <div className="mx-auto grid w-full max-w-5xl flex-1 gap-8 px-5 pt-6 md:grid-cols-2 md:items-center">
        <div className="pb-4 md:pb-16">
          <h1 className="text-4xl sm:text-5xl">{title}</h1>
          <div className="mt-4 max-w-[40ch] text-lg">{children}</div>
          {/* Theme colours would clash with the poster, so links here are always ink */}
          {actions && <div className="mt-7 flex flex-wrap gap-3 *:border-ink *:text-ink [&>*:first-child]:bg-ink [&>*:first-child]:text-white">{actions}</div>}
        </div>
        <Azmari className="mt-auto max-w-xl self-end justify-self-center" />
      </div>
    </main>
  );
}
