const MAX_BODY_BYTES = 1_000_000; // 1MB

/** Reads a request body with a hard byte cap (streaming, not after the fact). */
export async function readTextCapped(
  req: Request,
  maxBytes = MAX_BODY_BYTES,
): Promise<string | null> {
  const declared = Number(req.headers.get("content-length") || 0);
  if (declared > maxBytes) return null;
  if (!req.body) return "";
  const reader = req.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > maxBytes) {
      await reader.cancel().catch(() => undefined);
      return null;
    }
    chunks.push(value);
  }
  return Buffer.concat(chunks).toString("utf8");
}

export async function readJsonObject(
  req: Request,
  maxBytes = MAX_BODY_BYTES,
): Promise<Record<string, unknown> | null> {
  try {
    const text = await readTextCapped(req, maxBytes);
    if (text === null) return null;
    const data: unknown = JSON.parse(text);
    if (!data || typeof data !== "object" || Array.isArray(data)) return null;
    return data as Record<string, unknown>;
  } catch {
    return null;
  }
}

export function getStr(
  obj: Record<string, unknown>,
  key: string,
  max = 500,
): string {
  const value = obj[key];
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

/** Multipart with hard streaming cap (chunked-safe) before parsing. */
export async function readFormDataCapped(req: Request, maxBytes = 9_000_000): Promise<FormData | null> {
  const declared = Number(req.headers.get("content-length") || 0);
  if (declared > maxBytes || !req.body) return null;
  const reader = req.body.getReader(); const chunks: Uint8Array[] = []; let total = 0;
  for (;;) { const {done,value}=await reader.read(); if(done)break; total+=value.byteLength;
    if(total>maxBytes){await reader.cancel().catch(()=>undefined);return null;} chunks.push(value); }
  const body = Buffer.concat(chunks);
  try { return await new Request(req.url,{method:"POST",headers:req.headers,body}).formData(); } catch { return null; }
}
