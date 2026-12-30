import Link from "next/link";
import { TiplyLogo } from "@/components/shared/tiply-logo";

export const metadata = { title: "Terms" };

const SECTIONS: [string, string][] = [
  [
    "What Tiply does",
    "Tiply gives you a page where people can send you tips. Payments are processed by Chapa, whose own terms also apply.",
  ],
  [
    "Tips are gifts",
    "A tip is a voluntary payment. It doesn't buy goods or services, and creators don't owe anything in return.",
  ],
  [
    "Your account",
    "Give accurate details, keep your password private, and only collect money for yourself or people who have agreed to it.",
  ],
  [
    "What isn't allowed",
    "Impersonating someone, raising money under false pretences, or using Tiply for anything illegal. Pages that do this can be removed.",
  ],
  [
    "Payouts",
    "You can request a payout of your available balance. Payment fees reported by Chapa are taken out first. Payouts are reviewed before they are sent.",
  ],
  [
    "Refunds",
    "If a tip was sent by mistake, contact the creator. A refunded tip is taken out of the creator's balance.",
  ],
];

export default function TermsPage() {
  return (
    <main className="mx-auto max-w-2xl px-4 py-8 sm:px-6">
      <Link href="/" aria-label="Tiply home">
        <TiplyLogo />
      </Link>
      <h1 className="mt-12 text-5xl font-extrabold">Terms</h1>
      {SECTIONS.map(([title, body]) => (
        <section key={title} className="mt-8">
          <h2 className="text-2xl font-bold">{title}</h2>
          <p className="mt-2 text-lg leading-relaxed">{body}</p>
        </section>
      ))}
    </main>
  );
}
