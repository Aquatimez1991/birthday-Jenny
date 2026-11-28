export const DEFAULT_UNLOCK_AT = '2026-11-29T05:00:00Z';

export function birthdayStatus(now: number, unlockAt = DEFAULT_UNLOCK_AT) {
  const target = Date.parse(unlockAt);
  if (!Number.isFinite(target)) throw new Error('Invalid birthday configuration');
  return {
    serverTime: new Date(now).toISOString(),
    unlockAt: new Date(target).toISOString(),
    unlocked: now >= target,
    remainingSeconds: Math.max(0, Math.ceil((target - now) / 1000)),
  };
}
