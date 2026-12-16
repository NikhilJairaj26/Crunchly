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
  title: { default: "CrunchLy — learn to cook with people who just did", template: "%s · CrunchLy" },
  description:
    "Recipes from home cooks, a fridge that tells you what you can make tonight, and Kitchen help for any cooking question. Made for anyone cooking on their own.",
  applicationName: "CrunchLy",
  openGraph: { type: "website", siteName: "CrunchLy" },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#e7d9c3" },
    { media: "(prefers-color-scheme: dark)", color: "#241a14" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // Browser extensions (e.g. screen recorders) add attributes to <html>; ignore those.
    <html lang="en" className={`${bricolage.variable} ${kalam.variable}`} suppressHydrationWarning>
      <head>
        {/* Apply a theme picked in Settings before first paint, so there's no flash. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var m=matchMedia("(prefers-color-scheme: dark)"),f=function(){var t=localStorage.getItem("crunchly.theme");document.documentElement.classList.toggle("dark",t?t==="dark":m.matches)};f();m.addEventListener("change",f)}catch(e){}`,
          }}
        />
      </head>
      <body className="min-h-dvh">
        {children}
        <Toaster
          position="bottom-center"
          toastOptions={{
            className: "!rounded-2xl !border-line !bg-chosen !text-chosen-ink !font-sans",
          }}
        />
      </body>
    </html>
  );
}
