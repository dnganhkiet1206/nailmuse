/**
 * Free nail tech hiring post generator (public funnel tool).
 * Research 23/12/2026: finding techs is the owner's top worry —
 * BLS counts ~201,800 manicurist/pedicurist jobs (2025) growing 9%
 * to 2035 with ~21,900 openings a year, owners still recruit by
 * asking around, posting in Facebook groups (e.g. Vietnamese
 * "cần thợ nails" groups) and taping a sign in the window, and a
 * tech often learns the pay only after a trial day. Posts that get
 * replies state five things up front: skills needed, pay with real
 * numbers, schedule, city, and one way to apply — "competitive pay"
 * with no numbers reads as bad pay. One set of inputs here becomes
 * three channel-ready posts: a Vietnamese Facebook-group post (where
 * Vietnamese techs actually look), a full English job-board post,
 * and a short Instagram/window version.
 * Honest by construction: pay, perks and schedule are only ever the
 * owner's own words — blank pay says "message for pay details"
 * instead of inventing a number, and the UI warns that real numbers
 * get replies. Templates never mention age, gender, nationality or
 * looks (EEOC: job ads may not state such preferences), always ask
 * for a current state license, and never charge a tech to start.
 * Pure templates: no AI cost, no signup.
 */

export const HIRING_CHANNELS = [
  { value: "facebook-group", label: "Facebook group — tiếng Việt" },
  { value: "job-board", label: "Job board — full English post" },
  { value: "instagram", label: "Instagram / window — short" },
] as const;

export type HiringChannel = (typeof HIRING_CHANNELS)[number]["value"];

export function isHiringChannel(value: string): value is HiringChannel {
  return HIRING_CHANNELS.some((channel) => channel.value === value);
}

function clean(value: string, max: number): string {
  return value.replace(/\s+/g, " ").trim().slice(0, max);
}

export interface HiringPostInput {
  salon: string;
  /** City + state, e.g. "Houston, TX" — techs filter by drive time. */
  city?: string;
  /** Skills needed in the owner's words, e.g. "acrylic, gel-X, pedicure". */
  skills?: string;
  /** Pay in the owner's words, e.g. "6/4 split, keep 100% tips" — never invented. */
  pay?: string;
  /** Schedule in the owner's words, e.g. "full-time Tue–Sat". */
  schedule?: string;
  /** True perks only, e.g. "busy salon, fair turns, supplies provided". */
  perks?: string;
  /** One way to apply, e.g. a phone number the owner actually answers. */
  contact?: string;
  channel: HiringChannel;
  seed?: number;
}

/** Three copy-ready hiring posts matched to the channel. */
export function buildHiringPosts(input: HiringPostInput): string[] {
  const salon = clean(input.salon, 60) || "our salon";
  const city = clean(input.city ?? "", 60);
  const skills = clean(input.skills ?? "", 120);
  const pay = clean(input.pay ?? "", 120);
  const schedule = clean(input.schedule ?? "", 80);
  const perks = clean(input.perks ?? "", 160);
  const contact = clean(input.contact ?? "", 80);
  const seed = Math.abs(Math.trunc(input.seed ?? 0));

  const whereVi = city ? ` ở ${city}` : "";
  const whereEn = city ? ` in ${city}` : "";
  const skillsVi = skills ? `Cần thợ làm: ${skills}. ` : "";
  const skillsEn = skills ? `We need a tech who does: ${skills}. ` : "";
  const payVi = pay
    ? `Ăn chia/lương: ${pay}. `
    : "Ăn chia/lương: nhắn tin để biết chi tiết. ";
  const payEn = pay
    ? `Pay: ${pay}. `
    : "Pay: message us for pay details. ";
  const scheduleVi = schedule ? `Lịch làm: ${schedule}. ` : "";
  const scheduleEn = schedule ? `Schedule: ${schedule}. ` : "";
  const perksVi = perks ? `${perks}. ` : "";
  const perksEn = perks ? `${perks}. ` : "";
  const contactVi = contact
    ? `Liên hệ: ${contact} — gửi kèm hình móng đã làm nếu có.`
    : "Inbox trực tiếp cho tiệm — gửi kèm hình móng đã làm nếu có.";
  const contactEn = contact
    ? `To apply: ${contact} — send a few photos of your work if you have them.`
    : "To apply: message the salon — send a few photos of your work if you have them.";

  const banks: Record<HiringChannel, string[]> = {
    "facebook-group": [
      `💅 ${salon}${whereVi} cần thợ nail. ${skillsVi}${payVi}${scheduleVi}${perksVi}Yêu cầu có bằng nail còn hạn của bang. ${contactVi}`,
      `Tiệm ${salon}${whereVi} đang tìm thêm thợ. ${skillsVi}${payVi}${scheduleVi}${perksVi}Thợ có bằng nail của bang, làm lâu dài càng tốt. ${contactVi}`,
      `Cần thợ nail — ${salon}${whereVi}. ${skillsVi}${payVi}${scheduleVi}${perksVi}Chỉ cần tay nghề và bằng nail còn hạn, tiệm không thu phí khi vào làm. ${contactVi}`,
    ],
    "job-board": [
      `Licensed Nail Technician — ${salon}${whereEn}. ${skillsEn}${payEn}${scheduleEn}${perksEn}Requirements: current state nail technician or cosmetology license. ${contactEn} ${salon} is an equal opportunity employer.`,
      `${salon}${whereEn} is hiring a licensed nail technician. ${skillsEn}${payEn}${scheduleEn}${perksEn}You will need a current state nail or cosmetology license. ${contactEn} Equal opportunity employer — we hire on skill and license.`,
      `Now hiring: nail technician at ${salon}${whereEn}. ${skillsEn}${payEn}${scheduleEn}${perksEn}A current state license is required; there is never a fee to start. ${contactEn} ${salon} is an equal opportunity employer.`,
    ],
    instagram: [
      `We're hiring 💅 ${salon}${whereEn} is looking for a licensed nail tech. ${skillsEn}${payEn}${scheduleEn}${contactEn}`,
      `Join our team at ${salon}${whereEn} ✨ Licensed nail technician wanted. ${skillsEn}${payEn}${perksEn}${contactEn}`,
      `Now hiring at ${salon}${whereEn} 💅 ${skillsEn}${scheduleEn}${payEn}Licensed techs — we'd love to meet you. ${contactEn}`,
    ],
  };

  const bank = banks[input.channel];
  return [0, 1, 2].map((i) => bank[(seed + i) % bank.length]);
}
