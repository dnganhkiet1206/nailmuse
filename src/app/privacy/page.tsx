import type { Metadata } from "next";
import LegalShell from "@/components/LegalShell";
import LegalIdentity from "@/components/LegalIdentity";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How Polisha AI handles your account, salon profile and saved content.",
};

export default function PrivacyPage() {
  return (
    <LegalShell title="Privacy Policy">
      <section>
        <h2>1. The short version</h2>
        <p>
          Polisha AI helps nail salons write marketing content. To do that we store
          the account details, salon profile and saved content you give us — and
          not much else. You can download your account data or delete your account
          from Salon settings at any time.
        </p>
      </section>

      <section>
        <h2>2. What we collect</h2>
        <ul>
          <li>
            <strong>Account details:</strong> your email address, a securely
            hashed password (we never store the plain password) and your plan.
          </li>
          <li>
            <strong>Salon profile:</strong> salon name, salon address
            (street, city, state, ZIP and, when you pick a search suggestion,
            its map coordinates), services and prices, specialties, tone,
            booking and review links, opening hours, target clients and
            current offer that you choose to enter.
          </li>
          <li>
            <strong>Content you generate or edit:</strong> captions, campaigns,
            hashtags, visual ideas, notes and statuses saved in your library.
          </li>
          <li>
            <strong>Usage counters:</strong> how many generations you have used
            in the current month, so plan limits work.
          </li>
          <li>
            <strong>Technical basics:</strong> a session cookie so you stay
            logged in, a language cookie that remembers English or Vietnamese,
            a short-lived security cookie set only while you connect a
            Facebook, Instagram or Google account for publishing, plus
            standard server logs (such as IP address and request time) kept
            for security and troubleshooting.
          </li>
        </ul>
        <p>
          If you use rebook reminders, Lead Rescue or the public join page,
          Polisha AI stores client and lead names, phone numbers, email
          addresses, social handles, visit and inquiry dates,
          consent status/source/timestamps and discount codes you enter,
          import, or clients submit to your join page, only to prepare
          messages and show consent state for you. We never message your
          clients ourselves. We do not store payment card details or
          government IDs. We also store campaign tracking links and aggregate
          click/booking counts, money-outcome events you log, funnel events,
          waitlist details you submit, referral linkage, and billing
          identifiers from Stripe (customer/subscription IDs, not card data).
          If you connect Facebook, Instagram or Google for direct publishing,
          we store an encrypted access token, the connected account name, your
          scheduled posts and any photo you upload for a post, until you
          disconnect or delete your account.
        </p>
      </section>

      <section>
        <h2>3. How we use it</h2>
        <ul>
          <li>To create, save and show your content when you ask for it.</li>
          <li>To apply monthly plan limits and prevent abuse.</li>
          <li>To keep your account secure and debug problems.</li>
          <li>
            To process payments if and when paid plans are switched on (a
            payment provider such as Stripe would handle card data — we would
            not see your full card number).
          </li>
        </ul>
        <p>
          We do not sell your personal information and we do not use your salon
          content to advertise to your clients.
        </p>
      </section>

      <section>
        <h2>4. Who we share it with</h2>
        <ul>
          <li>
            <strong>AI provider (if enabled):</strong> when live AI writing is
            switched on, your salon profile, brief and notes are sent to the
            configured AI provider to generate the requested content.
          </li>
          <li>
            <strong>Email delivery provider:</strong> when we send you an
            account email such as an email verification or password reset link,
            your email address and that message are shared with our email
            delivery provider (Resend) only to deliver it.
          </li>
          <li>
            <strong>Address search (OpenStreetMap/Photon):</strong> when you
            type in the salon address search, the text you type is sent from
            our server to the Photon geocoder (OpenStreetMap data) to find
            matching US addresses. Your account identity is not sent. Address
            data is © OpenStreetMap contributors, available under the ODbL.
            You can always type the address manually instead.
          </li>
          <li>
            <strong>Hosting and infrastructure providers:</strong> the servers
            and database that run Polisha AI.
          </li>
          <li>
            <strong>Payment provider:</strong> once paid plans launch, to
            process subscriptions and invoices.
          </li>
          <li>
            <strong>Legal reasons:</strong> if required by law or to protect the
            rights and safety of users.
          </li>
        </ul>
      </section>

      <section>
        <h2>5. Demo workspaces</h2>
        <p>
          When you click “Try the demo”, a temporary guest workspace is created
          with a fictional sample salon. Guest workspaces are deleted
          automatically once they are more than 24 hours old (cleanup runs
          whenever a new demo workspace is opened).
        </p>
      </section>

      <section>
        <h2>6. How long we keep data</h2>
        <p>
          Active accounts keep their data until you delete the account. Guest
          demo workspaces are removed automatically after 24 hours. When you
          delete your account, your login, salon profile, saved content,
          clients, leads, consent ledger, publishing accounts/jobs, automation rule,
          outcomes, attribution and waitlist entry for that email are deleted
          immediately from the active database. A one-way hash of the email
          is retained only to prevent repeat free-trial abuse; Stripe may
          retain its own billing records as required for payments/tax, and
          routine backups, if any, expire on their normal short cycle.
        </p>
      </section>

      <section>
        <h2>7. Your choices and rights</h2>
        <ul>
          <li>
            <strong>Download:</strong> in Salon settings → “Export my data” get
            a JSON file with your account/profile, content, clients, leads and consent
            records, publishing/automation state, outcomes, attribution,
            billing identifiers and waitlist entry (safe columns only — no
            password, session, OAuth or confirmation tokens).
          </li>
          <li>
            <strong>Delete:</strong> in Salon settings → “Delete my account”
            removes your account and all of its data.
          </li>
          <li>
            <strong>Correct:</strong> edit your salon profile, or ask us using
            the contact below.
          </li>
        </ul>
        <p>
          Depending on where you live (for example California or the EU), you
          may have additional privacy rights such as access, correction or
          deletion. Contact us using the details below and we will respond as
          required by applicable law.
        </p>
      </section>

      <section>
        <h2>8. Cookies</h2>
        <p>
          We use functional cookies only: a session cookie to keep you logged
          in, a language cookie (polisha_locale) that remembers whether you chose
          English or Vietnamese, and a short-lived security cookie
          (nm_oauth_state) set only while you connect a Facebook, Instagram
          or Google account for publishing and cleared when that flow ends. We do not use advertising cookies or
          third-party tracking pixels on this site. If a salon shares a
          Polisha campaign tracking link, we count total clicks on that link
          for the salon — aggregate counts only, with no IP address, device
          fingerprint, or profile stored for the person who clicked.
        </p>
      </section>

      <section>
        <h2>9. Security &amp; children</h2>
        <p>
          Passwords are hashed with scrypt, sessions use HTTP-only cookies, and
          every account can only see its own content. No system is perfectly
          secure, so use a unique password. Polisha AI is a business tool for
          adults and is not directed to children under 16.
        </p>
      </section>

      <section>
        <h2>10. Changes and contact</h2>
        <p>
          If we make important changes we will update this page and the “Last
          updated” date; material changes will be communicated to account
          holders before they take effect. Questions or requests:{" "}
          <LegalIdentity />
        </p>
      </section>
    </LegalShell>
  );
}
