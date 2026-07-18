import Link from "next/link";
import { ConnectButton } from "./connect-button";

export function SiteHeader() {
  return (
    <header className="site-header">
      <div className="site-header-inner">
        <Link href="/" className="logo">
          Claim<span>Link</span>
        </Link>
        <nav className="nav">
          <Link href="/me">My claims</Link>
          <ConnectButton />
        </nav>
      </div>
    </header>
  );
}
