import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { isDemoEmail } from "@/lib/demo";
import {
  buildGoogleAuthUrl,
  buildMetaAuthUrl,
  providerConfig,
  signOAuthState,
  type PublishProvider,
} from "@/lib/publishing";
import { siteUrl } from "@/lib/site";
import { planHasFeature } from "@/lib/plans";

type Params = { params: Promise<{ provider: string }> };

export async function GET(_req: Request, ctx: Params) {
  const user = await getCurrentUser();
  const settings = `${siteUrl()}/app/settings`;
  if (!user) return NextResponse.redirect(`${siteUrl()}/login`);
  const raw = (await ctx.params).provider;
  const provider: PublishProvider | null =
    raw === "meta" || raw === "google" ? raw : null;
  if (!provider) return NextResponse.redirect(`${settings}?connect=invalid`);
  if (user.isGuest || isDemoEmail(user.email)) {
    return NextResponse.redirect(`${settings}?connect=demo`);
  }
  if (!planHasFeature(user.plan, "direct_publishing")) {
    return NextResponse.redirect(`${settings}?connect=plan_required#plan`);
  }
  if (!providerConfig(provider)) {
    return NextResponse.redirect(`${settings}?connect=not_configured`);
  }
  const state = signOAuthState(user.id, provider);
  const redirectUri = `${siteUrl()}/api/publish/connect/${provider}/callback`;
  const url =
    provider === "meta"
      ? buildMetaAuthUrl(state, redirectUri)
      : buildGoogleAuthUrl(state, redirectUri);
  const res = NextResponse.redirect(url);
  res.cookies.set("nm_oauth_state", state, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/api/publish/connect",
    maxAge: 600,
  });
  return res;
}
