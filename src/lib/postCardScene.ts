/**
 * Scene for a ready-to-post card's visual area.
 *
 * Owner feedback 24/12/2026: the ready list must look like real posts,
 * each card with its own meaningful visual — never the same repeated
 * image, never a fake client photo. The scene is chosen from the post's
 * own words (hook, caption, visual idea) so the visual previews what the
 * owner should shoot/post for THAT post, and the palette rotates by
 * position so neighbouring cards never look identical.
 */

export type PostSceneKind =
  | "beforeAfter"
  | "chrome"
  | "pedicure"
  | "gelx"
  | "review"
  | "openChairs"
  | "price"
  | "seasonal"
  | "freshSet";

export interface PostScene {
  kind: PostSceneKind;
  /** Big poster label drawn in the visual area. */
  labelEn: string;
  labelVi: string;
  /** What the owner should actually shoot — shown under the label. */
  shootEn: string;
  shootVi: string;
  /** Index into the card palette rotation (0–6). */
  palette: number;
}

const SCENES: Record<PostSceneKind, Omit<PostScene, "kind" | "palette">> = {
  beforeAfter: {
    labelEn: "Before → After",
    labelVi: "Trước → Sau",
    shootEn: "Same hands, same light, two shots",
    shootVi: "Cùng đôi tay, cùng ánh sáng, hai tấm",
  },
  chrome: {
    labelEn: "Chrome finish",
    labelVi: "Hiệu ứng chrome",
    shootEn: "Close-up under daylight, tilt slowly",
    shootVi: "Cận cảnh dưới nắng, nghiêng tay chậm",
  },
  pedicure: {
    labelEn: "Pedicure day",
    labelVi: "Ngày pedicure",
    shootEn: "Foot spa, fresh color, relaxed chair",
    shootVi: "Bồn ngâm, màu mới, ghế thư giãn",
  },
  gelx: {
    labelEn: "Gel-X set",
    labelVi: "Bộ Gel-X",
    shootEn: "Finished set on a clean background",
    shootVi: "Bộ móng hoàn thiện, nền sạch",
  },
  review: {
    labelEn: "Happy clients",
    labelVi: "Khách vui, review thật",
    shootEn: "Smiling client showing her set (with permission)",
    shootVi: "Khách cười khoe bộ móng (xin phép trước)",
  },
  openChairs: {
    labelEn: "Open chairs today",
    labelVi: "Ghế trống hôm nay",
    shootEn: "Your real empty chairs, today's times",
    shootVi: "Ghế trống thật của tiệm, giờ hôm nay",
  },
  price: {
    labelEn: "Real prices",
    labelVi: "Giá thật của tiệm",
    shootEn: "Menu board or price list, in focus",
    shootVi: "Bảng giá của tiệm, chụp rõ nét",
  },
  seasonal: {
    labelEn: "Seasonal set",
    labelVi: "Bộ móng theo mùa",
    shootEn: "Season colors on real finished sets",
    shootVi: "Màu theo mùa trên bộ móng thật",
  },
  freshSet: {
    labelEn: "Fresh set",
    labelVi: "Bộ móng mới",
    shootEn: "Today's finished set, natural light",
    shootVi: "Bộ móng vừa làm xong, ánh sáng tự nhiên",
  },
};

const MATCHERS: Array<[PostSceneKind, RegExp]> = [
  ["beforeAfter", /before|after|transformation|trước|sau khi/i],
  ["review", /\breviews?\b|\brating\b|\bstars?\b|google|đánh giá/i],
  ["openChairs", /open chair|opening|slot|walk[- ]?in|ghế trống|chỗ trống|available today/i],
  ["price", /\$\s?\d|price|menu|giá|bảng giá/i],
  ["pedicure", /pedicure|pedi\b|foot|feet|chân/i],
  ["chrome", /chrome|cat[- ]?eye|aura|glazed|pearl/i],
  ["gelx", /gel[- ]?x|builder|acrylic|dip powder|extensions?/i],
  [
    "seasonal",
    /christmas|holiday|valentine|halloween|thanksgiving|new year|spring|summer|fall|winter|season|giáng sinh|lễ|tết/i,
  ],
];

export function postCardScene(
  post: { hook: string; body: string; visualIdea?: string },
  index: number,
): PostScene {
  // Hook decides first, then the visual idea. The caption body never
  // drives the visual — a body that merely mentions reviews must not
  // turn a fresh-set post into a review card.
  const tiers = [post.hook, post.visualIdea ?? ""];
  let kind: PostSceneKind = "freshSet";
  for (const tier of tiers) {
    const hit = MATCHERS.find(([, pattern]) => pattern.test(tier))?.[0];
    if (hit) {
      kind = hit;
      break;
    }
  }
  return { kind, ...SCENES[kind], palette: ((index % 7) + 7) % 7 };
}

/** Platform accent dot classes — small, honest brand cue, no fake logos. */
export function platformDotClass(platform: string): string {
  const p = platform.toLowerCase();
  if (p.includes("instagram"))
    return "bg-[linear-gradient(45deg,#f9ce34,#ee2a7b,#6228d7)]";
  if (p.includes("facebook")) return "bg-[#1877f2]";
  if (p.includes("tiktok")) return "bg-white ring-1 ring-black/40";
  if (p.includes("google")) return "bg-[#4285f4]";
  return "bg-gold";
}

export function isVerticalFormat(platform: string, format: string): boolean {
  return /reel|short|story|tiktok/i.test(`${platform} ${format}`);
}

export function isCarouselFormat(format: string): boolean {
  return /carousel|album|slides?/i.test(format);
}
