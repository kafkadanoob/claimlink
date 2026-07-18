import { CreateClaimForm } from "@/components/create-claim-form";

export default function HomePage() {
  return (
    <>
      <section className="hero">
        <h1>I fronted. Here’s your share.</h1>
        <p>
          Create a claim link after you pay IRL. Drop it in any chat. They open
          it, pay on Monad, and you both get permanent proof. No group signup.
          No escrow pot.
        </p>
        <ol className="steps">
          <li>
            <span className="step-num">1</span>
            <span>Enter amount + memo for what you fronted</span>
          </li>
          <li>
            <span className="step-num">2</span>
            <span>Share the claim link in WhatsApp / iMessage / Telegram</span>
          </li>
          <li>
            <span className="step-num">3</span>
            <span>They pay · status flips to Paid · receipt is the same URL</span>
          </li>
        </ol>
      </section>

      <CreateClaimForm />
    </>
  );
}
