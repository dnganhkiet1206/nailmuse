import { redirect } from "next/navigation";
import RebookStudio from "@/components/RebookStudio";
import { getCurrentUser } from "@/lib/auth";
import { getAvgTicketCents, getLoyaltySettings, getProfile, listAllClients, listLeads } from "@/lib/db";
import { entitlementsFor } from "@/lib/plans";
import { isRescueBucket } from "@/lib/januaryRescue";
import { joinOfferPayload } from "@/lib/joinOffer";
import { getRequestLocale } from "@/lib/locale.server";
import { getMetaDictionary } from "@/lib/messages/meta";

export async function generateMetadata() {
  const locale = await getRequestLocale();
  return { title: getMetaDictionary(locale).rebook };
}

export default async function RebookPage({
  searchParams,
}: {
  searchParams: Promise<{ rescue?: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const { rescue } = await searchParams;
  const profile = getProfile(user.id);
  return (
    <RebookStudio
      initialClients={listAllClients(user.id)}
      salonName={profile.salonName}
      bookingLink={profile.bookingLink}
      reviewLink={profile.reviewLink}
      avgTicketCents={getAvgTicketCents(user.id)}
      initialRescue={rescue && isRescueBucket(rescue) ? rescue : null}
      initialJoinOffer={await joinOfferPayload(user.id)}
      initialLoyalty={getLoyaltySettings(user.id)}
      initialLeads={listLeads(user.id)}
      maxOpenLeads={entitlementsFor(user.plan).maxOpenLeads}
    />
  );
}
