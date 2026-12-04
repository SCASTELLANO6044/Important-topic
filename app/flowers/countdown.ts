// Budapest is on CET (UTC+01:00) on 6 December. Keep the instant identical
// for visitors in other time zones, and never roll over to another year.
export const REUNION_DATE = "2026-12-06T22:00:00+01:00";
export const REUNION_TIME = Date.parse(REUNION_DATE);

export function getCountdown(now: number) {
  const total = Math.max(0, Math.ceil((REUNION_TIME - now) / 1000));
  return {
    days: Math.floor(total / 86400),
    hours: Math.floor(total / 3600) % 24,
    minutes: Math.floor(total / 60) % 60,
    seconds: total % 60,
    complete: total === 0,
  };
}
