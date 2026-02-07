import { CouponWithPicks } from '@/types/database';

export type ComputedCouponStatus = 'won' | 'lost' | 'void' | 'pending';

/**
 * Compute a coupon's display status based on its picks.
 * - Any pick lost → coupon lost
 * - All picks void → coupon void
 * - All picks won (or won+void with ≥1 won) → coupon won
 * - Otherwise → pending (still in progress)
 */
export const computeCouponStatus = (coupon: CouponWithPicks): ComputedCouponStatus => {
  const picks = coupon.picks;
  if (picks.length === 0) return 'pending';

  const lost = picks.some(p => p.status === 'lost');
  if (lost) return 'lost';

  const allVoid = picks.every(p => p.status === 'void');
  if (allVoid) return 'void';

  const pending = picks.some(p => p.status === 'pending');
  if (pending) return 'pending';

  const hasWon = picks.some(p => p.status === 'won');
  if (hasWon) return 'won';

  return 'pending';
};
