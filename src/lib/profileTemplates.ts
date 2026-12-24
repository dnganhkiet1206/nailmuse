/**
 * One-tap profile templates for owners who hate typing: service + sample
 * price menus, specialty sets/chips, and target-client sets/chips.
 *
 * Honesty: template prices are SAMPLE reference prices for a typical US
 * salon, clearly labeled as such in the UI — the owner must adjust them to
 * their own menu before saving. Applying a template never silently
 * overwrites typed data: the UI asks replace vs add-missing first, and the
 * merge helpers here dedupe case-insensitively, keeping the owner's entry.
 */

export interface ServiceRow {
  name: string;
  /** Price text as shown, e.g. "$45", "$45+", "from $10", or "" if none. */
  price: string;
}

export interface ServiceTemplate {
  id: string;
  labelEn: string;
  labelVi: string;
  hintEn: string;
  hintVi: string;
  rows: ServiceRow[];
}

const row = (name: string, price: string): ServiceRow => ({ name, price });

export const SERVICE_TEMPLATES: ServiceTemplate[] = [
  {
    id: "everyday",
    labelEn: "Everyday basics",
    labelVi: "Cơ bản hằng ngày",
    hintEn: "Classic walk-in menu",
    hintVi: "Menu tiệm walk-in phổ biến",
    rows: [
      row("Classic Manicure", "$25"),
      row("Gel Manicure", "$45"),
      row("Classic Pedicure", "$40"),
      row("Gel Pedicure", "$55"),
      row("Dip Powder", "$50"),
      row("Acrylic Full Set", "$55"),
      row("Acrylic Fill", "$40"),
      row("Polish Change", "$15"),
    ],
  },
  {
    id: "gel-acrylic",
    labelEn: "Gel & acrylic studio",
    labelVi: "Chuyên gel & bột",
    hintEn: "Extensions and fills",
    hintVi: "Nối móng và fill",
    rows: [
      row("Gel-X Extensions", "$65"),
      row("Builder Gel Set", "$60"),
      row("Acrylic Full Set", "$60"),
      row("Acrylic Fill", "$45"),
      row("Gel Manicure", "$45"),
      row("Dip Powder", "$55"),
      row("French Tips", "$15+"),
      row("Custom Nail Art", "from $10"),
      row("Soak-Off Removal", "$15"),
    ],
  },
  {
    id: "luxury-spa",
    labelEn: "Luxury spa",
    labelVi: "Spa cao cấp",
    hintEn: "Spa rituals, higher ticket",
    hintVi: "Trải nghiệm spa, vé cao hơn",
    rows: [
      row("Luxury Spa Manicure", "$45"),
      row("Gel Manicure", "$55"),
      row("Deluxe Spa Pedicure", "$65"),
      row("Hot Stone Pedicure", "$75"),
      row("Jelly Pedicure", "$70"),
      row("Gel-X Extensions", "$75"),
      row("Paraffin Treatment", "$15"),
      row("Callus Care", "$15"),
    ],
  },
  {
    id: "pedicure-focused",
    labelEn: "Pedicure-focused",
    labelVi: "Chuyên pedicure",
    hintEn: "Pedi chairs are the star",
    hintVi: "Ghế pedicure là chủ lực",
    rows: [
      row("Classic Pedicure", "$40"),
      row("Gel Pedicure", "$55"),
      row("Deluxe Spa Pedicure", "$60"),
      row("Hot Stone Pedicure", "$70"),
      row("Jelly Pedicure", "$65"),
      row("Classic Manicure", "$25"),
      row("Gel Manicure", "$45"),
      row("Callus Care", "$15"),
    ],
  },
  {
    id: "art-design",
    labelEn: "Nail art & design",
    labelVi: "Vẽ & thiết kế móng",
    hintEn: "Sets made for photos",
    hintVi: "Set đẹp để chụp ảnh",
    rows: [
      row("Gel-X Extensions", "$70"),
      row("Custom Nail Art", "from $15"),
      row("Chrome Finish", "$15"),
      row("Cat-Eye Gel", "$55"),
      row("Ombre Set", "$65"),
      row("French Tips", "$15+"),
      row("3D Nail Art", "from $20"),
      row("Gel Manicure", "$50"),
    ],
  },
  {
    id: "express",
    labelEn: "Express & walk-ins",
    labelVi: "Nhanh & khách vãng lai",
    hintEn: "Fast services, fair prices",
    hintVi: "Dịch vụ nhanh, giá mềm",
    rows: [
      row("Express Manicure", "$20"),
      row("Express Pedicure", "$35"),
      row("Gel Manicure", "$40"),
      row("Dip Powder", "$45"),
      row("Polish Change", "$12"),
      row("Acrylic Fill", "$38"),
      row("Kids Manicure", "$18"),
      row("Men's Manicure", "$25"),
    ],
  },
];

// ---------- Service rows: parse / format / merge ----------

const PRICE_IN_LINE = /(from\s*)?\$\s?(\d+(?:\.\d{1,2})?)(\+)?/i;

export function normalizePriceText(raw: string): string {
  const value = raw.trim();
  if (!value) return "";
  const m = value.match(PRICE_IN_LINE);
  if (m) return `${m[1] ? "from " : ""}$${m[2]}${m[3] ?? ""}`;
  const bare = value.match(/^(\d+(?:\.\d{1,2})?)(\+)?$/);
  if (bare) return `$${bare[1]}${bare[2] ?? ""}`;
  return value.slice(0, 20);
}

function parseServiceLine(line: string): ServiceRow | null {
  const trimmed = line.trim().replace(/^[-•*]\s*/, "");
  if (!trimmed) return null;
  const m = trimmed.match(PRICE_IN_LINE);
  if (!m) return { name: trimmed.slice(0, 80), price: "" };
  const name = trimmed
    .replace(PRICE_IN_LINE, "")
    .replace(/[:\-–—]\s*$/, "")
    .trim()
    .slice(0, 80);
  if (!name) return null;
  return { name, price: normalizePriceText(m[0]) };
}

/**
 * Parse the stored services/priceList text into editable rows. Handles the
 * line format ("Gel Manicure $45") and the onboarding comma format
 * ("Gel manicure, Pedicure"). When both texts exist they are unioned by
 * service name, with the price list's price winning.
 */
export function parseServiceRows(services: string, priceList = ""): ServiceRow[] {
  const rows: ServiceRow[] = [];
  const byKey = new Map<string, ServiceRow>();
  const add = (parsed: ServiceRow | null, priceWins: boolean) => {
    if (!parsed) return;
    const key = parsed.name.toLowerCase();
    const existing = byKey.get(key);
    if (existing) {
      if (parsed.price && (priceWins || !existing.price)) existing.price = parsed.price;
      return;
    }
    const copy = { ...parsed };
    byKey.set(key, copy);
    rows.push(copy);
  };
  const serviceLines = (services || "").includes("\n")
    ? (services || "").split(/\r?\n/)
    : (services || "").split(",");
  for (const line of serviceLines) add(parseServiceLine(line), false);
  for (const line of (priceList || "").split(/\r?\n/)) add(parseServiceLine(line), true);
  return rows.slice(0, 40);
}

export function formatServiceRows(rows: ServiceRow[]): { services: string; priceList: string } {
  const clean = rows
    .map((r) => ({ name: r.name.trim().slice(0, 80), price: normalizePriceText(r.price) }))
    .filter((r) => r.name)
    .slice(0, 40);
  return {
    services: clean.map((r) => (r.price ? `${r.name} ${r.price}` : r.name)).join("\n"),
    priceList: clean.filter((r) => r.price).map((r) => `${r.name} ${r.price}`).join("\n"),
  };
}

export type TemplateApplyMode = "replace" | "add";

/** Apply a service template without ever duplicating a service name. */
export function applyServiceTemplate(
  current: ServiceRow[],
  template: ServiceTemplate,
  mode: TemplateApplyMode,
): ServiceRow[] {
  if (mode === "replace") return template.rows.map((r) => ({ ...r }));
  const seen = new Set(current.map((r) => r.name.trim().toLowerCase()).filter(Boolean));
  const merged = current.map((r) => ({ ...r }));
  for (const candidate of template.rows) {
    if (seen.has(candidate.name.toLowerCase())) continue;
    seen.add(candidate.name.toLowerCase());
    merged.push({ ...candidate });
  }
  return merged.slice(0, 40);
}

export function hasServiceData(rows: ServiceRow[]): boolean {
  return rows.some((r) => r.name.trim());
}

// ---------- Specialty & audience chips/sets ----------

export interface ChipSet {
  id: string;
  labelEn: string;
  labelVi: string;
  items: string[];
}

export const SPECIALTY_CHIPS: string[] = [
  "Gel-X extensions", "Builder gel", "Chrome nails", "Cat-eye gel",
  "French tips", "Custom nail art", "3D nail art", "Ombre sets",
  "Dip powder", "Sculpted acrylic", "Structured manicure",
  "Luxury spa pedicure", "Hot stone pedicure", "Jelly pedicure",
  "Bridal parties", "Callus care", "Paraffin treatment",
  "Kids manicure", "Men's manicure", "Custom press-on sets",
];

export const SPECIALTY_SETS: ChipSet[] = [
  {
    id: "gel-design",
    labelEn: "Gel-X & design",
    labelVi: "Gel-X & vẽ",
    items: ["Gel-X extensions", "Chrome nails", "Cat-eye gel", "Custom nail art", "French tips"],
  },
  {
    id: "spa-care",
    labelEn: "Spa & care",
    labelVi: "Spa & chăm sóc",
    items: ["Luxury spa pedicure", "Hot stone pedicure", "Jelly pedicure", "Callus care", "Paraffin treatment"],
  },
  {
    id: "acrylic-sculpted",
    labelEn: "Acrylic & sculpted",
    labelVi: "Bột & tạo dáng",
    items: ["Sculpted acrylic", "Dip powder", "Ombre sets", "3D nail art", "French tips"],
  },
  {
    id: "natural",
    labelEn: "Natural & healthy nails",
    labelVi: "Móng tự nhiên, khỏe",
    items: ["Structured manicure", "Builder gel", "French tips", "Paraffin treatment"],
  },
  {
    id: "bridal-events",
    labelEn: "Bridal & events",
    labelVi: "Cô dâu & tiệc",
    items: ["Bridal parties", "Gel-X extensions", "French tips", "Custom nail art", "Luxury spa pedicure"],
  },
  {
    id: "family",
    labelEn: "Family-friendly",
    labelVi: "Thân thiện gia đình",
    items: ["Kids manicure", "Men's manicure", "Luxury spa pedicure", "Dip powder"],
  },
];

export const AUDIENCE_CHIPS: string[] = [
  "Women 25–45", "Working professionals", "Students", "Brides & bridal parties",
  "Moms", "Local regulars", "New to the area", "Nail-art lovers",
  "Gel-X fans", "Spa & self-care clients", "Men", "Kids & teens",
  "Seniors", "Walk-ins", "Lunch-break clients", "Event & holiday clients",
];

export const AUDIENCE_SETS: ChipSet[] = [
  {
    id: "regulars",
    labelEn: "Local regulars",
    labelVi: "Khách quen quanh tiệm",
    items: ["Local regulars", "Women 25–45", "Working professionals", "Walk-ins"],
  },
  {
    id: "young-trendy",
    labelEn: "Young & trendy",
    labelVi: "Trẻ, thích trend",
    items: ["Students", "Nail-art lovers", "Gel-X fans", "Event & holiday clients"],
  },
  {
    id: "bridal-spa",
    labelEn: "Bridal & spa",
    labelVi: "Cô dâu & spa",
    items: ["Brides & bridal parties", "Spa & self-care clients", "Women 25–45", "Event & holiday clients"],
  },
  {
    id: "family-neighborhood",
    labelEn: "Family neighborhood",
    labelVi: "Khu dân cư gia đình",
    items: ["Moms", "Kids & teens", "Men", "Local regulars", "Seniors"],
  },
  {
    id: "busy-professionals",
    labelEn: "Busy professionals",
    labelVi: "Người bận rộn",
    items: ["Working professionals", "Lunch-break clients", "New to the area", "Local regulars"],
  },
];

/** Split a comma list into items (specialties/audience storage format). */
export function parseChipList(value: string): string[] {
  return (value || "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean)
    .slice(0, 30);
}

export function formatChipList(items: string[]): string {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of items) {
    const clean = item.trim().slice(0, 60);
    const key = clean.toLowerCase();
    if (!clean || seen.has(key)) continue;
    seen.add(key);
    out.push(clean);
  }
  return out.join(", ").slice(0, 1000);
}

/** Toggle one chip in a comma list; manual text outside chips is kept. */
export function toggleChip(value: string, chip: string): string {
  const items = parseChipList(value);
  const exists = items.some((item) => item.toLowerCase() === chip.toLowerCase());
  return formatChipList(
    exists ? items.filter((item) => item.toLowerCase() !== chip.toLowerCase()) : [...items, chip],
  );
}

export function chipIsActive(value: string, chip: string): boolean {
  return parseChipList(value).some((item) => item.toLowerCase() === chip.toLowerCase());
}

/** Apply a chip set: replace, or add only the missing chips. */
export function applyChipSet(value: string, set: ChipSet, mode: TemplateApplyMode): string {
  if (mode === "replace") return formatChipList(set.items);
  return formatChipList([...parseChipList(value), ...set.items]);
}
