import Link from "next/link";
import { TiplyLogo } from "@/components/shared/tiply-logo";

const LINKS = [
  ["Sign in", "/login"],
  ["Create an account", "/register"],
  ["Terms", "/terms"],
  ["Privacy", "/privacy"],
];

export function LandingFooter() {
  return (
    <footer className="bg-ink text-white">
      <div className="mx-auto flex max-w-[82rem] flex-col gap-6 px-5 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <TiplyLogo />
        <nav className="flex flex-wrap gap-x-7 gap-y-3 font-semibold" aria-label="Footer">
          {LINKS.map(([label, href]) => (
            <Link key={href} href={href} className="hover:underline">
              {label}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}
