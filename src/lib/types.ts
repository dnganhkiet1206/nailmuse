import type {
  CampaignChannel,
  CampaignTypeValue,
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

export interface User {
  id: number;
  email: string;
  plan: string;
  isGuest: boolean;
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
  audience: string;
  offer: string;
  updatedAt: string;
}

export type ContentKind = "post" | "campaign";
export type ContentStatus = "new" | "used";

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
