import { NextResponse } from "next/server";
import { handleStripeWebhook } from "@/lib/billingWebhook";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const result = await handleStripeWebhook(req);
  return NextResponse.json(result.body, { status: result.status });
}
