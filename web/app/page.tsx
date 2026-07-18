import { CreateClaimForm } from "@/components/create-claim-form";

export default function HomePage() {
  return (
    <>
      <section className="hero">
        <p className="kicker">Monad · Spark · post-front settlement</p>
        <h1>I fronted. Here&apos;s your share.</h1>
        <p className="lede">
          You put the card down. They said &ldquo;I&apos;ll send it.&rdquo; Days
          pass. ClaimLink turns that into a{" "}
          <strong>pay link + permanent onchain receipt</strong> — no group app,
          no escrow pot, no chasing in the chat.
        </p>

        <ol className="steps">
          <li>
            <span className="step-num">1</span>
            <span>
              <strong>Right after you pay IRL</strong> — amount + what it was for
            </span>
          </li>
          <li>
            <span className="step-num">2</span>
            <span>
              <strong>Drop one link</strong> in WhatsApp / iMessage / Telegram
              (or one link each for the table)
            </span>
          </li>
          <li>
            <span className="step-num">3</span>
            <span>
              <strong>They pay on Monad</strong> — same URL becomes the Paid
              receipt forever
            </span>
          </li>
        </ol>
      </section>

      <CreateClaimForm />

      <section className="why-grid">
        <div className="why-card">
          <h3>Why not Splitwise / Venmo?</h3>
          <p>
            Ledgers track debt; they don&apos;t force settlement. Payment apps
            need the same network and still get ignored. ClaimLink is the
            settlement object itself — a URL with shared truth.
          </p>
        </div>
        <div className="why-card">
          <h3>Why not a group bill splitter?</h3>
          <p>
            Group pots need participant lists and escrow choreography. We stay{" "}
            <strong>1:1 claim links</strong>. Equal-split only mints N separate
            claims — still no pot, still no addresses up front.
          </p>
        </div>
        <div className="why-card">
          <h3>Why Monad?</h3>
          <p>
            Friend debts are small. High fees kill the social UX. Monad&apos;s
            low fees + fast finality mean a $8 Uber share settles at the curb —
            and a whole table can pay their links in parallel.
          </p>
        </div>
      </section>

      <section className="diff-table-wrap">
        <h2 className="section-title">Hard differentiation</h2>
        <div className="diff-table">
          <div className="diff-row diff-head">
            <span>Group pot splitters</span>
            <span>ClaimLink</span>
          </div>
          <div className="diff-row">
            <span>N participants, shared pot</span>
            <span>1 creditor → 1 claim → 1 pay (or N independent links)</span>
          </div>
          <div className="diff-row">
            <span>Creator often funds escrow</span>
            <span>Creditor never locks funds</span>
          </div>
          <div className="diff-row">
            <span>Addresses / group setup</span>
            <span>Link is enough — open in any chat</span>
          </div>
          <div className="diff-row">
            <span>Trip accounting</span>
            <span>Post-front moment: you already paid IRL</span>
          </div>
        </div>
      </section>
    </>
  );
}
