import { getPublishJob } from "@/lib/db";
import { verifyConfirmSignature } from "@/lib/publishing";
import { approvePublishJob, cancelPublishJob } from "@/lib/publishService";

function page(title: string, body: string): Response {
  return new Response(
    `<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
     <body style="font-family:system-ui;background:#160d12;color:#faf6ef;display:grid;place-items:center;min-height:100dvh;margin:0;padding:24px">
     <main style="max-width:420px;text-align:center"><h1 style="font-size:28px">${title}</h1><p style="color:#c9b8ad;line-height:1.6">${body}</p>
     <p><a href="/app/settings" style="color:#c9a45c">Mở Polisha AI / Open Polisha AI</a></p></main></body></html>`,
    { headers: { "Content-Type": "text/html; charset=utf-8" } },
  );
}

/** Email confirmation: GET only shows a confirm page (mail scanners
 * prefetch links); the POST button performs approve/cancel. */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const jobId = Number(url.searchParams.get("job"));
  const action = url.searchParams.get("action") ?? "";
  const exp = url.searchParams.get("exp") ?? "";
  const sig = url.searchParams.get("sig") ?? "";
  if (!Number.isInteger(jobId) || jobId <= 0 || !verifyConfirmSignature(jobId, action, exp, sig)) {
    return page("Link không còn hiệu lực", "Link xác nhận đã hết hạn hoặc không đúng. Bài chưa được đăng. / This confirmation link expired. Nothing was posted.");
  }
  const label = action === "cancel" ? "Huỷ bài này / Cancel this post" : "Duyệt đăng bài này / Approve this post";
  return new Response(
    `<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
     <body style="font-family:system-ui;background:#160d12;color:#faf6ef;display:grid;place-items:center;min-height:100dvh;margin:0;padding:24px">
     <main style="max-width:420px;text-align:center"><h1 style="font-size:28px">Xác nhận / Confirm</h1>
     <p style="color:#c9b8ad;line-height:1.6">Bấm nút dưới để ${action === "cancel" ? "huỷ bài, bài sẽ không được đăng" : "duyệt đăng bài theo giờ đã hẹn"}. / Tap below to ${action === "cancel" ? "cancel — it will not be posted" : "approve posting at the scheduled time"}.</p>
     <form method="post" action="/api/publish/confirm?job=${jobId}&action=${action}&exp=${exp}&sig=${sig}">
     <button type="submit" style="background:#c9a45c;color:#160d12;border:0;border-radius:999px;padding:14px 28px;font-size:16px;font-weight:600;cursor:pointer">${label}</button></form>
     </main></body></html>`,
    { headers: { "Content-Type": "text/html; charset=utf-8" } },
  );
}

export async function POST(req: Request) {
  const url = new URL(req.url);
  const jobId = Number(url.searchParams.get("job"));
  const action = url.searchParams.get("action") ?? "";
  const exp = url.searchParams.get("exp") ?? "";
  const sig = url.searchParams.get("sig") ?? "";
  if (!Number.isInteger(jobId) || jobId <= 0 || !verifyConfirmSignature(jobId, action, exp, sig)) {
    return page("Link không còn hiệu lực", "Link xác nhận đã hết hạn hoặc không đúng. Bài chưa được đăng. / This confirmation link expired. Nothing was posted.");
  }
  // Job lookup by id only after signature verified; owner id from row.
  const { getDbJobOwner } = await import("@/lib/db");
  const ownerId = getDbJobOwner(jobId);
  if (!ownerId) return page("Không tìm thấy bài", "Bài này không còn trong hàng đợi.");
  const job = getPublishJob(ownerId, jobId);
  if (!job || job.status !== "pending_approval") {
    return page("Đã xử lý rồi", "Bài này đã được duyệt, huỷ hoặc đăng trước đó. / Already handled.");
  }
  if (action === "cancel") {
    // CAS: only a still-pending job can be cancelled from this link.
    if (!cancelPublishJob(ownerId, jobId)) {
      return page("Đã xử lý rồi", "Bài này đã được duyệt, huỷ hoặc đăng trước đó. / Already handled.");
    }
    return page("Đã huỷ bài", "Bài sẽ không được đăng. / Cancelled — it will not be posted.");
  }
  const approved = await approvePublishJob(ownerId, jobId);
  if (!approved || approved.status === "pending_approval" || approved.status === "cancelled") {
    return page("Đã xử lý rồi", "Bài này đã được duyệt, huỷ hoặc đăng trước đó. / Already handled.");
  }
  return page("Đã duyệt đăng", "Bài sẽ đăng đúng giờ đã hẹn. / Approved — it will post at the scheduled time.");
}
