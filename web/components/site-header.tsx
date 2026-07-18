import Link from "next/link";
import { ConnectButton } from "./connect-button";

export function SiteHeader() {
  return (
    <header className="site-header">
      <div className="site-header-inner">
        <Link href="/" className="wordmark" aria-label="ClaimLink home">
          <span className="wordmark-claim">Claim</span>
          <span className="wordmark-join" aria-hidden="true" />
          <span className="wordmark-link">Link</span>
        </Link>
        <nav className="nav" aria-label="Primary">
          <Link href="/me" className="nav-link">
            My claims
          </Link>
          <ConnectButton />
        </nav>
      </div>
    </header>
  );
}
