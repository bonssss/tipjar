import Link from "next/link";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { TiplyLogo } from "@/components/shared/tiply-logo";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const link = "rounded-lg px-3 py-2 font-bold whitespace-nowrap hover:bg-ink/10";

export function LandingNavbar({ signedIn }: { signedIn: boolean }) {
  return (
    <header className="sticky top-0 z-30 bg-hot text-ink">
      <nav className="mx-auto flex h-18 max-w-[82rem] items-center justify-between px-5 sm:px-8" aria-label="Main">
        <Link href="/" aria-label="Tiply home">
          <TiplyLogo />
        </Link>
        <div className="flex items-center gap-1 sm:gap-2">
          <a href="#how" className={`${link} hidden md:block`}>
            How it works
          </a>
          <a href="#payouts" className={`${link} hidden md:block`}>
            Getting paid
          </a>
          <ThemeToggle className="text-ink hover:bg-ink/10" />
          {signedIn ? (
            <Link href="/dashboard" className={buttonVariants({ variant: "ink", size: "sm" })}>
              Dashboard
            </Link>
          ) : (
            <>
              <Link href="/login" className={link}>
                Sign in
              </Link>
              <Link href="/register" className={cn(buttonVariants({ variant: "ink", size: "sm" }), "hidden sm:inline-flex")}>
                Get your page
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
