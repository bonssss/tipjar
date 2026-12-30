import Link from "next/link";
import { TiplyLogo } from "@/components/shared/tiply-logo";

export const metadata = { title: "Privacy" };

const SECTIONS: [string, string][] = [
  [
    "What we store about creators",
    "Your name, email, username, profile details, goals and the payout account you enter. Your password is stored only as a hash.",
  ],
  [
    "What we store about supporters",
    "The amount, the note, and the name and email if you give them. If you tip without your name, we don't save your name, email or account with the tip.",
  ],
  [
    "Who sees what",
    "A creator sees the name, email and note you leave. Your name and note can appear on their public page. Your email never does.",
  ],
  [
    "Payments",
    "Chapa processes payments on its own page. Tiply never receives card numbers or wallet PINs.",
  ],
  [
    "Cookies",
    "One cookie keeps you signed in. Your light or dark choice is saved in your browser. There are no advertising or tracking cookies.",
  ],
  [
    "Deleting your data",
    "Delete your account from Settings. This removes your profile, goals and tip history.",
  ],
];

export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-2xl px-4 py-8 sm:px-6">
      <Link href="/" aria-label="Tiply home">
        <TiplyLogo />
      </Link>
      <h1 className="mt-12 text-5xl font-extrabold">Privacy</h1>
      {SECTIONS.map(([title, body]) => (
        <section key={title} className="mt-8">
          <h2 className="text-2xl font-bold">{title}</h2>
          <p className="mt-2 text-lg leading-relaxed">{body}</p>
        </section>
      ))}
    </main>
  );
}
