// Session idle timeout: a stolen cookie should not stay useful for the
// full 30-day absolute lifetime if the real owner stops using it.
// Sessions unused for this long are revoked on next presentation.
export const SESSION_IDLE_MS = 7 * 24 * 60 * 60 * 1000;
// last_seen_at is only rewritten when it is at least this old, so normal
// browsing does not turn every request into a database write.
export const SESSION_TOUCH_MS = 60 * 60 * 1000;

/**
 * True when a session has been idle past the limit. Legacy rows with an
 * empty/unparseable last_seen_at are treated as active (they get stamped
 * on first use after deploy) so an upgrade never logs everyone out.
 */
export function isSessionIdle(
  lastSeenIso: string,
  nowMs: number = Date.now(),
  idleMs: number = SESSION_IDLE_MS,
): boolean {
  if (!lastSeenIso) return false;
  const lastSeen = Date.parse(lastSeenIso);
  if (Number.isNaN(lastSeen)) return false;
  return nowMs - lastSeen > idleMs;
}

export function shouldTouchSession(
  lastSeenIso: string,
  nowMs: number = Date.now(),
): boolean {
  if (!lastSeenIso) return true;
  const lastSeen = Date.parse(lastSeenIso);
  if (Number.isNaN(lastSeen)) return true;
  return nowMs - lastSeen >= SESSION_TOUCH_MS;
}
