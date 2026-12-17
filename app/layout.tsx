import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Toaster } from "sonner";

import "./globals.css";

const familjen = localFont({
  src: "./fonts/familjen.woff2",
  variable: "--font-familjen",
  weight: "400 700",
  display: "swap",
});

const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(appUrl),
  title: { default: "CrunchLy: what are you having tonight?", template: "%s · CrunchLy" },
  description:
    "See what home cooks made today, find out what your half-full fridge can do, and ask someone when the dal goes wrong.",
  applicationName: "CrunchLy",
  openGraph: { type: "website", siteName: "CrunchLy" },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#1c1920" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // Browser extensions (e.g. screen recorders) add attributes to <html>; ignore those.
    <html lang="en" className={familjen.variable} suppressHydrationWarning>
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
          // On a phone it clears the tab bar.
          mobileOffset={{ bottom: "calc(5.5rem + env(safe-area-inset-bottom))" }}
          toastOptions={{
          className: "!rounded-xl !border-0 !bg-accent !text-accent-ink !font-semibold !font-sans",
          }}
        />
      </body>
    </html>
  );
}
