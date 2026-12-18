const MAX_BODY_BYTES = 1_000_000; // 1MB

export async function readJsonObject(
  req: Request,
): Promise<Record<string, unknown> | null> {
  try {
    const text = await req.text();
    if (text.length > MAX_BODY_BYTES) return null;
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
