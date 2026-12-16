import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Toaster } from "sonner";

import "./globals.css";

const bricolage = localFont({
  src: "./fonts/bricolage.woff2",
  variable: "--font-bricolage",
  weight: "200 800",
  display: "swap",
});

const kalam = localFont({
  src: [
    { path: "./fonts/kalam-400.woff2", weight: "400" },
    { path: "./fonts/kalam-700.woff2", weight: "700" },
  ],
  variable: "--font-kalam",
  display: "swap",
});

const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(appUrl),
  title: { default: "CrunchLy — recipes from home cooks", template: "%s · CrunchLy" },
  description: "Share the recipes you actually cook. Follow home cooks, save what you want to make, and cook step by step.",
  applicationName: "CrunchLy",
  openGraph: { type: "website", siteName: "CrunchLy" },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#111611" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // Browser extensions (e.g. screen recorders) add attributes to <html>; ignore those.
    <html lang="en" className={`${bricolage.variable} ${kalam.variable}`} suppressHydrationWarning>
      <body className="min-h-dvh">
        {children}
        <Toaster
          position="bottom-center"
          toastOptions={{
            className: "!rounded-2xl !border-line !bg-ink !text-paper !font-sans",
          }}
        />
      </body>
    </html>
  );
}
