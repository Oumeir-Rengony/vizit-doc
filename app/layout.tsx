import type { Metadata } from "next";
import { Atkinson_Hyperlegible_Next, Gabarito } from "next/font/google";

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
        <Toaster>{children}</Toaster>
      </body>
    </html>
  );
}
