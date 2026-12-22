import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { upsertConnectedAccount } from "@/lib/db";
import { isDemoEmail } from "@/lib/demo";
import {
  encryptToken,
  exchangeGoogleCode,
  exchangeMetaCode,
  providerConfig,
  PublishError,
  verifyOAuthState,
  type PublishProvider,
} from "@/lib/publishing";
import { checkRateLimit } from "@/lib/ratelimit";
import { siteUrl } from "@/lib/site";

type Params = { params: Promise<{ provider: string }> };

export async function GET(req: Request, ctx: Params) {
  const settings = `${siteUrl()}/app/settings#publishing`;
  const user = await getCurrentUser();
  if (!user) return NextResponse.redirect(`${siteUrl()}/login`);
  const raw = (await ctx.params).provider;
  const provider: PublishProvider | null =
    raw === "meta" || raw === "google" ? raw : null;
  if (!provider) return NextResponse.redirect(`${settings}?connect=invalid`);
  if (user.isGuest || isDemoEmail(user.email)) {
    return NextResponse.redirect(`${settings}?connect=demo`);
  }
  if (!providerConfig(provider)) {
    return NextResponse.redirect(`${settings}?connect=not_configured`);
  }
  const limited = checkRateLimit(`oauth:${user.id}`, 20, 10 * 60 * 1000);
  if (!limited.ok) return NextResponse.redirect(`${settings}?connect=rate_limited`);

  const url = new URL(req.url);
  const code = url.searchParams.get("code") ?? "";
  const state = url.searchParams.get("state") ?? "";
  const cookieState = (await cookies()).get("nm_oauth_state")?.value ?? "";
  if (
    !code ||
    !state ||
    state !== cookieState ||
    !verifyOAuthState(state, user.id, provider)
  ) {
    return NextResponse.redirect(`${settings}?connect=state_mismatch`);
  }

  const redirectUri = `${siteUrl()}/api/publish/connect/${provider}/callback`;
  try {
    const discovered =
      provider === "meta"
        ? await exchangeMetaCode(code, redirectUri)
        : await exchangeGoogleCode(code, redirectUri);
    for (const account of discovered) {
      upsertConnectedAccount(user.id, {
        provider,
        channel: account.channel,
        externalId: account.externalId,
        displayName: account.displayName,
        tokenEncrypted: encryptToken(account.token),
        scopes: account.scopes,
      });
    }
    const res = NextResponse.redirect(`${settings}?connect=ok`);
    res.cookies.set("nm_oauth_state", "", { path: "/api/publish/connect", maxAge: 0 });
    return res;
  } catch (err) {
    const reason = err instanceof PublishError ? err.code : "failed";
    return NextResponse.redirect(`${settings}?connect=${reason}`);
  }
}
