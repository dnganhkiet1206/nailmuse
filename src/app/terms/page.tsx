import type { Metadata } from "next";
import LegalShell from "@/components/LegalShell";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "The basic rules for using Polisha AI to write your salon marketing.",
};

export default function TermsPage() {
  return (
    <LegalShell title="Terms of Service">
      <section>
        <h2>1. What Polisha AI is</h2>
        <p>
          Polisha AI is a web app that helps nail salons draft social media posts
          and marketing messages (SMS, email, Instagram DM) based on information
          you provide. If you connect your Facebook, Instagram or Google
          account and grant permission, Polisha AI can publish posts you
          approved (or, only if you turn it on, post automatically). It does
          not send client messages, take bookings or process client payments
          on your behalf. You can disconnect a channel at any time.
        </p>
        <p>
          By creating an account or using the demo workspace you agree to these
          Terms. If you use Polisha AI for a salon or business, you confirm you
          are allowed to act for that business.
        </p>
      </section>

      <section>
        <h2>2. Your account</h2>
        <ul>
          <li>Give accurate signup information and keep your password private.</li>
          <li>You must be at least 18 years old to create an account.</li>
          <li>
            One person or salon is responsible for everything done through its
            account. Tell us right away if you believe it has been misused.
          </li>
        </ul>
      </section>

      <section>
        <h2>3. AI content needs a human check</h2>
        <p>
          Captions, hashtags, offers, tips and posting ideas are drafts. AI and
          template output can be inaccurate, incomplete or unsuitable for your
          situation. You are responsible for reviewing and editing everything
          before you post or send it — especially prices, dates, promotions,
          health claims and anything a client might rely on.
        </p>
        <p>
          Polisha AI does not provide legal, tax, accounting or marketing
          performance advice or guarantees of bookings or revenue.
        </p>
      </section>

      <section>
        <h2>4. Sending texts, emails and DMs responsibly</h2>
        <ul>
          <li>
            You send messages yourself using your own phone, email or tools.
            Make sure your clients have agreed to receive marketing texts or
            emails, keep an opt-out method (for example “Reply STOP”), and
            follow applicable laws such as the TCPA and CAN-SPAM, plus platform
            rules.
          </li>
          <li>
            Don’t use Polisha AI to write spam, misleading or illegal messages,
            or content that harasses or discriminates against anyone.
          </li>
          <li>
            Review-request drafts should never offer discounts or rewards in
            exchange for reviews — Google and other platforms prohibit
            incentivised reviews.
          </li>
        </ul>
      </section>

      <section>
        <h2>5. Plans and limits</h2>
        <ul>
          <li>
            The Free plan includes 7 generations per calendar month (each
            content calendar or campaign counts as one generation). Other
            limits may be shown on the pricing page.
          </li>
          <li>
            Paid plans (Starter $19/month and Pro $39/month) are shown for
            planning purposes and are not being charged yet. When payment opens,
            prices and billing terms will be shown at checkout, and you will be
            able to cancel before each renewal.
          </li>
          <li>
            We may adjust limits or features, and may suspend accounts that
            abuse the service or break these Terms.
          </li>
        </ul>
      </section>

      <section>
        <h2>6. Your content</h2>
        <p>
          You keep ownership of the salon information, notes and other content
          you submit, and of the captions and messages you save. You give
          Polisha AI permission to store and process that content only to operate
          the service for you (for example to generate and display your drafts
          and export your data).
        </p>
        <p>
          You are responsible for the content you publish and for making sure
          it is truthful and does not infringe anyone else’s rights. Example
          salons, names and links in the demo are fictional.
        </p>
      </section>

      <section>
        <h2>7. Availability and ending use</h2>
        <p>
          Polisha AI is an early-stage product. We work to keep it available and
          accurate, but it is provided “as is” without warranties, and it may
          change or have downtime. You can stop using it at any time and delete
          your account from Salon settings. We may suspend or end access if
          needed to protect the service or users, or if required by law.
        </p>
      </section>

      <section>
        <h2>8. Limits of liability</h2>
        <p>
          To the fullest extent permitted by law, Polisha AI and its operator are
          not liable for indirect or consequential losses, lost profits, lost
          bookings or lost data, and our total liability for any claim about
          the service is limited to the amount you paid us in the 3 months
          before the claim (or $0 if you used the demo or Free plan). Nothing
          in these Terms limits rights that cannot be limited by law.
        </p>
      </section>

      <section>
        <h2>9. Changes and contact</h2>
        <p>
          We may update these Terms as the product changes; the “Last updated”
          date will change and important updates will be communicated to account
          holders. Questions about these Terms: <strong>[your contact email]</strong>{" "}
          · [your business name and mailing address].
        </p>
      </section>
    </LegalShell>
  );
}
