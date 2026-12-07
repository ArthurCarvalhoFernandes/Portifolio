// Pure timing model for the formation sequence. All times are in seconds.
export const FORMATION_DURATION = 1.4;
export const FORMATION_STAGGER = 0.42;

export function formationRemaining(
  elapsed: number,
  order: number,
  count: number,
): number {
  const delay = FORMATION_STAGGER * order / Math.max(1, count - 1);
  const duration = FORMATION_DURATION - FORMATION_STAGGER;
  const t = Math.max(0, Math.min(1, (elapsed - delay) / duration));
  return 1 - t * t * (3 - 2 * t);
}
