import type { Metadata } from "next";
import { Barlow_Condensed, IBM_Plex_Mono, Inter } from "next/font/google";
import { ModeBanner } from "@/components/ModeBanner";
import { SiteHeader } from "@/components/SiteHeader";
import { ViewerProvider } from "@/components/ViewerProvider";
import "./globals.css";

const barlow = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-barlow",
});
const plex = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-plex",
});
const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: { default: "ASTRA: Zero Hour — Round 01", template: "%s — ASTRA: Zero Hour" },
  description: "Round 01 portal for ASTRA: Zero Hour teams at BMSIT&M.",
  icons: { icon: "/images/astra-logo.webp" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${barlow.variable} ${plex.variable} ${inter.variable}`}>
      <body className="flex min-h-screen flex-col">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:bg-accent focus:px-4 focus:py-2 focus:text-bg"
        >
          Skip to content
        </a>
        <ViewerProvider>
          <ModeBanner />
          <SiteHeader />
          <main id="main" className="flex-1 py-10">
            {children}
          </main>
          <footer className="border-t border-line py-6">
            <div className="shell flex flex-wrap justify-between gap-2">
              <p className="eyebrow">ASTRA: Zero Hour / Analyse. Investigate. Solve.</p>
              <p className="eyebrow">
                GHATAK and all incident materials are fictional event scenarios.
              </p>
            </div>
          </footer>
        </ViewerProvider>
      </body>
    </html>
  );
}
