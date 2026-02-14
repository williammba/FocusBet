export type SportType = 'football' | 'basketball';
export type ConfidenceLevel = number; // 0-100
export type PickStatus = 'pending' | 'won' | 'lost' | 'void';
export type CouponStatus = 'active' | 'won' | 'lost' | 'void' | 'pending';
export type AppRole = 'admin' | 'user';

export interface Pick {
  id: string;
  sport: SportType;
  home_team: string;
  away_team: string;
  league: string;
  match_date: string;
  bet_type: string;
  bet_type_en: string | null;
  odds: number;
  confidence: number;
  analysis: string | null;
  analysis_en: string | null;
  status: PickStatus;
  created_at: string;
  updated_at: string;
}

export interface Coupon {
  id: string;
  name: string;
  name_en: string | null;
  description: string | null;
  description_en: string | null;
  total_odds: number;
  status: CouponStatus;
  created_at: string;
  updated_at: string;
}

export interface CouponPick {
  id: string;
  coupon_id: string;
  pick_id: string;
  created_at: string;
}

export interface CouponWithPicks extends Coupon {
  picks: Pick[];
}

export interface UserRole {
  id: string;
  user_id: string;
  role: AppRole;
  created_at: string;
}
