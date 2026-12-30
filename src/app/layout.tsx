import type { Metadata, Viewport } from "next";
import "./globals.css";
import { InlineScript } from "@/components/shared/inline-script";
import { themeScript } from "@/components/shared/theme-script";
import { ThemeSync } from "@/components/shared/use-theme";
import { ToastProvider } from "@/components/ui/toast";
import { getAppUrl } from "@/lib/env";

export const metadata: Metadata = {
  metadataBase: new URL(getAppUrl()),
  title: { default: "Tiply: get tipped for what you're good at", template: "%s · Tiply" },
  description: "Share one link or QR code and let people tip you in birr with Telebirr, CBE Birr or a card.",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ff5233" },
    { media: "(prefers-color-scheme: dark)", color: "#1b071a" },
  ],
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning>
      <body className="antialiased">
        <InlineScript html={themeScript} />
        <ThemeSync />
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
