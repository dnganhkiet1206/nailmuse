import type { Profile } from "./types.ts";

type ProfileCore = Pick<Profile, "salonName" | "services" | "bookingLink">;
type ProfileIdentity = Pick<Profile, "salonName" | "bookingLink">;

/** Name and booking link: enough for signed review replies. */
export function hasSalonIdentity(profile: ProfileIdentity): boolean {
  return Boolean(profile.salonName.trim() && profile.bookingLink.trim());
}

/** Name, services and booking link: what the overview checklist asks for. */
export function hasSalonCore(profile: ProfileCore): boolean {
  return hasSalonIdentity(profile) && Boolean(profile.services.trim());
}
