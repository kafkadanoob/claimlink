import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "@/components/providers";
import { SiteHeader } from "@/components/site-header";

export const metadata: Metadata = {
  title: "ClaimLink — I fronted. Here’s your share.",
  description:
    "One-link onchain payment claims for money you already paid IRL. Built on Monad for Spark.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <Providers>
          <div className="shell">
            <SiteHeader />
            <main className="main">{children}</main>
            <footer className="footer">
              ClaimLink on Monad Testnet · 1:1 post-front claims · not a group pot
              splitter ·{" "}
              <a
                href="https://buildanything.so/hackathons/spark"
                target="_blank"
                rel="noreferrer"
              >
                Spark
              </a>
            </footer>
          </div>
        </Providers>
      </body>
    </html>
  );
}
