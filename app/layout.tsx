import type { Metadata } from "next";
import { Atkinson_Hyperlegible_Next, Gabarito } from "next/font/google";
import Link from "next/link";

import { ContactCard } from "@/components/app/contact-card";
import { ContactFooter } from "@/components/app/contact-footer";
import { DemoBar } from "@/components/app/demo-bar";
import { DiaryGate } from "@/components/app/diary-gate";
import { DoctorSignature } from "@/components/app/doctor-signature";
import { Logo } from "@/components/app/logo";
import { MainNav } from "@/components/app/main-nav";
import { Toaster } from "@/components/ui/toast";

import "./globals.css";

const atkinson = Atkinson_Hyperlegible_Next({
  variable: "--font-atkinson",
  subsets: ["latin"],
  fallback: ["system-ui", "sans-serif"],
  // Next.js has no size data for this font, so it cannot adjust the fallback.
  adjustFontFallback: false,
});

const gabarito = Gabarito({
  variable: "--font-gabarito",
  subsets: ["latin"],
  weight: "700",
});

export const metadata: Metadata = {
  // Link previews need full addresses, so change this if the site moves.
  metadataBase: new URL("https://vizitdoc.vercel.app"),
  title: { default: "VizitDocter", template: "%s | VizitDocter" },
  description: "A doctor's diary and patient records.",
  // The preview picture is app/opengraph-image.png.
  openGraph: { siteName: "VizitDocter", type: "website", locale: "en_GB" },
  twitter: { card: "summary_large_image" },
  robots: { index: false },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${atkinson.variable} ${gabarito.variable} scroll-pt-24 antialiased`}
    >
      <body>
        <Toaster>
          <a
            href="#content"
            className="sr-only z-50 rounded-lg bg-primary px-4 py-2 text-primary-foreground focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
          >
            Skip to content
          </a>
          <div className="min-h-dvh lg:grid lg:grid-cols-[15rem_minmax(0,1fr)]">
            <div className="border-b bg-card lg:border-r lg:border-b-0">
              <div className="flex flex-col gap-6 px-4 py-2 lg:sticky lg:top-0 lg:max-h-dvh lg:overflow-y-auto lg:px-3 lg:py-6">
                <Link
                  href="/"
                  className="self-start rounded-md px-1 outline-none focus-visible:ring-3 focus-visible:ring-ring lg:px-3"
                >
                  <Logo />
                </Link>
                <MainNav />
                <DoctorSignature />
                <ContactCard />
              </div>
            </div>
            <div className="flex min-w-0 flex-col">
              <DemoBar />
              <main
                id="content"
                className="mx-auto w-full max-w-6xl flex-1 px-4 pt-6 pb-16 sm:px-8 lg:pt-8"
              >
                <DiaryGate>{children}</DiaryGate>
              </main>
              <ContactFooter />
            </div>
          </div>
        </Toaster>
      </body>
    </html>
  );
}
