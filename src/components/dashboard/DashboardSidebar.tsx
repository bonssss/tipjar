"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, Coins, ExternalLink, Home, LogOut, Settings, ShieldCheck, Target, User } from "lucide-react";
import { logoutAction } from "@/actions/auth";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { TiplyLogo } from "@/components/shared/tiply-logo";
import { cn } from "@/lib/utils";

const NAV = [
  { name: "Home", href: "/dashboard", icon: Home },
  { name: "Tips", href: "/dashboard/tips", icon: Coins },
  { name: "Goals", href: "/dashboard/goals", icon: Target },
  { name: "Analytics", href: "/dashboard/analytics", icon: BarChart3 },
  { name: "Profile", href: "/dashboard/profile", icon: User },
  { name: "Settings", href: "/dashboard/settings", icon: Settings },
];

export function DashboardSidebar({ username, isAdmin }: { username: string | null; isAdmin: boolean }) {
  const pathname = usePathname();

  const signOut = (
    <form action={logoutAction}>
      <button type="submit" aria-label="Sign out" className="cursor-pointer rounded-xl p-2.5 hover:bg-white/12">
        <LogOut className="size-5" />
      </button>
    </form>
  );

  return (
    <>
      {/* Small screens: slim top bar, tabs along the bottom */}
      <div className="flex h-16 items-center justify-between bg-ink px-4 text-white md:hidden">
        <Link href="/" aria-label="Tiply home">
          <TiplyLogo />
        </Link>
        <div className="flex items-center">
          <ThemeToggle className="text-white hover:bg-white/12" />
          {signOut}
        </div>
      </div>
      <nav
        aria-label="Dashboard"
        className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-6 bg-ink pb-[env(safe-area-inset-bottom)] md:hidden"
      >
        {NAV.map(({ name, href, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            aria-current={pathname === href ? "page" : undefined}
            className={cn(
              "flex flex-col items-center gap-0.5 py-2 text-[0.8rem] font-semibold",
              pathname === href ? "text-hot" : "text-white/75"
            )}
          >
            <Icon className="size-5" />
            {name}
          </Link>
        ))}
      </nav>

      <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 flex-col bg-ink p-4 text-white md:flex">
        <Link href="/" aria-label="Tiply home" className="px-2 pt-2 pb-8">
          <TiplyLogo />
        </Link>
        <nav aria-label="Dashboard" className="space-y-1">
          {[...NAV, ...(isAdmin ? [{ name: "Admin", href: "/admin", icon: ShieldCheck }] : [])].map(
            ({ name, href, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                aria-current={pathname === href ? "page" : undefined}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3 py-2.5 font-semibold",
                  pathname === href ? "bg-hot text-ink" : "hover:bg-white/12"
                )}
              >
                <Icon className="size-5" />
                {name}
              </Link>
            )
          )}
        </nav>
        <div className="mt-auto flex items-center justify-between">
          {username && (
            <Link
              href={`/tip/${username}`}
              target="_blank"
              className="inline-flex min-w-0 items-center gap-1.5 rounded-xl px-3 py-2 font-semibold hover:bg-white/12"
            >
              <span className="truncate">My page</span> <ExternalLink className="size-4 shrink-0" />
            </Link>
          )}
          <div className="flex">
            <ThemeToggle className="text-white hover:bg-white/12" />
            {signOut}
          </div>
        </div>
      </aside>
    </>
  );
}
