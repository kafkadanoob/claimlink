import type { Metadata } from "next";
import { Manrope, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/providers";
import { SiteHeader } from "@/components/site-header";
import { NetworkBanner } from "@/components/network-banner";

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
});

const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-plex",
  display: "swap",
});

export const metadata: Metadata = {
  title: "ClaimLink: I already paid. Bill them.",
  description:
    "Post-front payment claims on Monad. Create a link after you pay IRL. Friends pay. Same URL is the permanent receipt. Not a group pot.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${manrope.variable} ${plexMono.variable}`}
    >
      <body>
        <Providers>
          <div className="shell">
            <SiteHeader />
            <div className="banner-slot">
              <NetworkBanner />
            </div>
            <main className="main">{children}</main>
            <footer className="footer">
              <span className="footer-product">
                <span className="footer-mark">ClaimLink</span>{" "}
                <span className="footer-sep" aria-hidden>
                  ·
                </span>{" "}
                post-front 1:1 claims on Monad · not a group pot ·{" "}
                <a
                  href="https://buildanything.so/hackathons/spark"
                  target="_blank"
                  rel="noreferrer"
                >
                  Spark
                </a>
              </span>
              <span className="footer-credit">
                Built by Tolu for Build Anything on Monad.
              </span>
            </footer>
          </div>
        </Providers>
      </body>
    </html>
  );
}
