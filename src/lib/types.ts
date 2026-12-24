import type {
  CampaignChannel,
  CampaignTypeValue,
  FeedbackValue,
  GoalValue,
  Platform,
} from "./options";

export interface GeneratedPost {
  day: string;
  platform: string;
  format: string;
  hook: string;
  caption: string;
  hashtags: string[];
  visualIdea: string;
  cta: string;
  bestTime: string;
}

export interface GeneratedCampaign {
  title: string;
  channel: string;
  headline: string;
  body: string;
  cta: string;
  tips: string[];
}

export interface CalendarInput {
  goal: GoalValue;
  platforms: Platform[];
  days: number;
  notes: string;
  /** Optional ISO date (YYYY-MM-DD) for the first post. */
  startDate?: string;
}

export interface CampaignInput {
  campaignType: CampaignTypeValue;
  channel: CampaignChannel;
  offer: string;
  notes: string;
}

export interface ReviewReplyInput {
  rating: number;
  reviewerName: string;
  reviewText: string;
  notes: string;
}

export interface GeneratedReviewReply {
  reply: string;
}

export interface User {
  id: number;
  email: string;
  plan: string;
  isGuest: boolean;
  emailVerified: boolean;
  createdAt: string;
}

export interface Profile {
  userId: number;
  salonName: string;
  city: string;
  services: string;
  specialties: string;
  tone: string;
  bookingLink: string;
  reviewLink: string;
  audience: string;
  offer: string;
  /** Brand memory: bảng giá thật từng dòng + giờ mở cửa thật (chủ nhập). */
  priceList?: string;
  hours?: string;
  /**
   * Structured real address. `city` above stays derived as "City, ST" for
   * AI/templates/join/card. addressSource "osm" = owner picked a search
   * suggestion unedited; "manual" = typed/edited by hand (never "verified").
   */
  addressLine?: string;
  cityName?: string;
  stateCode?: string;
  postalCode?: string;
  countryCode?: string;
  latitude?: number | null;
  longitude?: number | null;
  addressSource?: "" | "osm" | "manual";
  updatedAt: string;
}

export type ContentKind = "post" | "campaign" | "reply";
export type ContentStatus = "new" | "used";
export type ContentFeedback = "" | FeedbackValue;

export interface ContentItem {
  id: number;
  kind: ContentKind;
  title: string;
  platform: string;
  format: string;
  dayLabel: string;
  hook: string;
  body: string;
  hashtags: string[];
  visualIdea: string;
  cta: string;
  bestTime: string;
  tips: string[];
  status: ContentStatus;
  feedback: ContentFeedback;
  goal: string;
  channel: string;
  source: string;
  createdAt: string;
}

export interface NewContent {
  kind: ContentKind;
  title: string;
  platform: string;
  format: string;
  dayLabel: string;
  hook: string;
  body: string;
  hashtags: string[];
  visualIdea: string;
  cta: string;
  bestTime: string;
  tips: string[];
  goal: string;
  channel: string;
  source: string;
}
