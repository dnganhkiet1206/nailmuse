import { LEGAL_PLACEHOLDERS, legalIdentity } from "@/lib/legal";

/**
 * Contact block for Terms/Privacy. Values come from LEGAL_* env config;
 * anything not configured yet renders an explicit bilingual placeholder
 * ("to be updated before paid plans open" / "sẽ cập nhật trước khi mở
 * bán") instead of an invented business name, email or address.
 */
export default function LegalIdentity() {
  const identity = legalIdentity();
  return (
    <span>
      {identity.contactEmail ? (
        <a
          href={`mailto:${identity.contactEmail}`}
          className="font-semibold text-white underline"
        >
          {identity.contactEmail}
        </a>
      ) : (
        <strong>
          {LEGAL_PLACEHOLDERS.contactEmail.en} (
          <span lang="vi">{LEGAL_PLACEHOLDERS.contactEmail.vi}</span>)
        </strong>
      )}{" "}
      ·{" "}
      {identity.businessName ?? (
        <>
          {LEGAL_PLACEHOLDERS.businessName.en} (
          <span lang="vi">{LEGAL_PLACEHOLDERS.businessName.vi}</span>)
        </>
      )}
      ,{" "}
      {identity.mailingAddress ?? (
        <>
          {LEGAL_PLACEHOLDERS.mailingAddress.en} (
          <span lang="vi">{LEGAL_PLACEHOLDERS.mailingAddress.vi}</span>)
        </>
      )}
      .
    </span>
  );
}
