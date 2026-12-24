import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getUsage, effectiveMonthlyLimit } from "@/lib/db";
import { monthKey, planName } from "@/lib/plans";
import {
  acquireGenerationLock,
  checkRateLimit,
  rateLimitResponse,
} from "@/lib/ratelimit";
import type { User } from "@/lib/types";
import { aiRequiresVerification } from "@/lib/verification";

/**
 * Shared guard for every AI generation route, so auth, burst limit,
 * monthly budget, generation lock and the AI-verification gate behave
 * identically everywhere instead of being copy-pasted per route.
 */
export async function requireGenerateUser(): Promise<
  { user: User; response?: undefined } | { user?: undefined; response: Response }
> {
  const user = await getCurrentUser();
  if (!user) {
    return {
      response: NextResponse.json(
        { error: "unauthorized", message: "Please log in." },
        { status: 401 },
      ),
    };
  }
  const burst = checkRateLimit(`gen:${user.id}`, 25, 5 * 60 * 1000);
  if (!burst.ok) return { response: rateLimitResponse(burst.retryAfterSec) };
  return { user };
}

export function checkGenerationBudget(user: User):
  | {
      month: string;
      limit: number;
      allowAi: boolean;
      aiFree: boolean;
      releaseLock: () => void;
      response?: undefined;
    }
  | { response: Response } {
  const month = monthKey();
  const used = getUsage(user.id, month);
  const limit = effectiveMonthlyLimit(user.id, user.plan);
  if (used >= limit) {
    return {
      response: NextResponse.json(
        {
          error: "limit_reached",
          message: `You've used all ${limit} generations this month on the ${planName(user.plan)} plan. Upgrade to keep creating.`,
          usage: { used, limit },
        },
        { status: 402 },
      ),
    };
  }
  const releaseLock = acquireGenerationLock(user.id);
  if (!releaseLock) {
    return {
      response: NextResponse.json(
        {
          error: "generation_in_progress",
          message: "A generation is already running. Wait for it to finish.",
        },
        { status: 409 },
      ),
    };
  }
  return {
    month,
    limit,
    allowAi: !user.isGuest && !aiRequiresVerification(user.emailVerified),
    aiFree: user.plan === "free",
    releaseLock,
  };
}
