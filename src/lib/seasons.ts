/** US nail-season moments salons actually book around. */
export const SEASONS = [
  { key: "januaryRefresh", name: "January refresh (slow season)", month: 1, day: 10, theme: "pre-book December clients, overdue regulars, weekday regulars, quiet weekday chairs" },
  { key: "valentines", name: "Valentine's Day", month: 2, day: 14, theme: "pink/red sets, couples' pedicures" },
  { key: "springBreak", name: "Spring break", month: 3, day: 20, theme: "bright colors, vacation-ready sets, pedicure season opening" },
  { key: "mothersDay", name: "Mother's Day", month: 5, day: 10, theme: "mom-and-me appointments, soft elegant sets" },
  { key: "prom", name: "Prom & graduation", month: 5, day: 25, theme: "prom sets, group bookings, chrome and French tips" },
  { key: "memorialDay", name: "Memorial Day", month: 5, day: 25, theme: "first bright summer sets, sandal-ready pedicures, clean neutrals, holiday hours, summer routine" },
  { key: "fathersDay", name: "Father's Day", month: 6, day: 18, theme: "dad-and-me chairs side by side, dad's first pedicure, clean buffed nails, longer massage, dad's summer routine" },
  { key: "summer", name: "Summer", month: 6, day: 21, theme: "neon, fruit art, pedicures, sandal season" },
  { key: "fourthOfJuly", name: "Fourth of July", month: 7, day: 4, theme: "red, white and blue sets, vacation pedicures, holiday hours" },
  { key: "backToSchool", name: "Back to school", month: 8, day: 20, theme: "teacher sets, fresh-start colors, student specials" },
  { key: "laborDay", name: "Labor Day", month: 9, day: 6, theme: "last summer sets, first fall colors, holiday hours, September routine reset" },
  { key: "halloween", name: "Halloween", month: 10, day: 31, theme: "spooky-cute art, black/orange sets, party nails" },
  { key: "thanksgiving", name: "Thanksgiving", month: 11, day: 26, theme: "warm browns, family-photo-ready sets, gratitude posts" },
  { key: "christmas", name: "Christmas & New Year", month: 12, day: 25, theme: "red/gold sets, party nails, NYE sparkle" },
] as const;

export type SeasonKey = (typeof SEASONS)[number]["key"];

export function nextSeasons(now = new Date(), count = 3) {
  return SEASONS.map((s) => {
    let date = new Date(now.getFullYear(), s.month - 1, s.day);
    if (date.getTime() < now.getTime() - 14 * 86400000) {
      date = new Date(now.getFullYear() + 1, s.month - 1, s.day);
    }
    return { ...s, date };
  })
    .sort((a, b) => a.date.getTime() - b.date.getTime())
    .slice(0, count);
}
