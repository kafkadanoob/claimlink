import { CreateClaimForm } from "@/components/create-claim-form";
import { ClaimLine } from "@/components/claim-line";

export default function HomePage() {
  return (
    <div className="home">
      <div className="home-grid">
        <section className="home-narrative" aria-labelledby="home-hero">
          <p className="context-label">Post-front settlement · Monad</p>
          <h1 id="home-hero" className="hero-display">
            <span className="hero-line">I already paid.</span>
            <span className="hero-line">Bill them.</span>
          </h1>
          <p className="hero-support">No group pot. Just their share.</p>
          <ClaimLine variant="home" />
          <p className="hero-explain">
            You covered the Uber, dinner or tickets. Create their exact share,
            send the link, and keep the receipt when they pay.
          </p>
          <ol className="micro-seq" aria-label="How it works">
            <li>Create</li>
            <li aria-hidden="true" className="micro-seq-dot" />
            <li>Send</li>
            <li aria-hidden="true" className="micro-seq-dot" />
            <li>Settled</li>
          </ol>
        </section>

        <section className="home-create" aria-label="Create a claim">
          <CreateClaimForm />
        </section>
      </div>

      <aside className="home-footnote" aria-label="What ClaimLink is not">
        <p>
          <strong>Not a group pot.</strong> Each claim is one person, one exact
          amount, one link. Equal-split only mints separate links. Friends can
          pay at the same time without using a shared balance.
        </p>
      </aside>
    </div>
  );
}
