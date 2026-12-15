import "server-only";

/**
 * A per-address limit kept in the server's memory, so it is per instance: a brake on a script, not
 * a guarantee. The database's own limit (deliver.ts, isRateLimited) is used where there is one.
 */

const WINDOW_MS = 10 * 60_000;
const recent = new Map<string, number[]>();

/** True when `key` has been counted `max` times in the last ten minutes; counts this one otherwise. */
export function limitedInMemory(key: string, max: number) {
  const now = Date.now();
  if (recent.size > 1000) {
    for (const [k, times] of recent) if (!times.some((t) => now - t < WINDOW_MS)) recent.delete(k);
  }
  const times = (recent.get(key) ?? []).filter((t) => now - t < WINDOW_MS);
  if (times.length >= max) {
    recent.set(key, times);
    return true;
  }
  times.push(now);
  recent.set(key, times);
  return false;
}
