import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "@/components/providers";
import { SiteHeader } from "@/components/site-header";
import { NetworkBanner } from "@/components/network-banner";

export const metadata: Metadata = {
  title: "ClaimLink — I fronted. Here's your share.",
  description:
    "Post-front payment claims on Monad. Create a link after you pay IRL. Friends pay. Same URL is the permanent receipt. Not a group pot.",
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
            <div className="banner-slot">
              <NetworkBanner />
            </div>
            <main className="main">{children}</main>
            <footer className="footer">
              ClaimLink · post-front 1:1 claims on Monad · not a group pot
              splitter · built for{" "}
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
