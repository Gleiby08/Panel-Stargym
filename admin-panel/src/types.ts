export type AdminSection =
  | 'overview'
  | 'plans'
  | 'routines'
  | 'payment'
  | 'members'
  | 'memberships'
  | 'classes'
  | 'reservations'
  | 'coupons'
  | 'tags';

export type Profile = {
  id: string;
  full_name: string;
  role: 'admin' | 'member';
  created_at: string;
};

export type MembershipPlan = {
  id: string;
  name: string;
  description: string;
  price: number;
  currency: string;
  billing_period: string;
  benefits: string[];
  is_active: boolean;
  is_sample: boolean;
  sort_order: number;
};

export type WorkoutRoutine = {
  id: string;
  name_es: string;
  name_en: string;
  description: string;
  default_duration_minutes: number;
  is_rest_day: boolean;
  is_active: boolean;
  sort_order: number;
};

export type MobilePaymentSettings = {
  id: number;
  bank_name: string;
  bank_code: string;
  account_holder: string;
  phone_number: string;
  identity_number: string;
  instructions: string;
  is_active: boolean;
  usd_to_ves_rate: number | string | null;
};

export type Membership = {
  id: string;
  user_id: string;
  plan_id: string;
  status: 'active' | 'paused' | 'expired' | 'cancelled';
  starts_at: string;
  ends_at: string | null;
  created_at: string;
};

export type GymClass = {
  id: string;
  name: string;
  coach_name: string;
  starts_at: string;
  duration_minutes: number;
  capacity: number;
  location: string;
  is_active: boolean;
};

export type ClassReservation = {
  id: string;
  class_id: string;
  user_id: string;
  status: 'booked' | 'cancelled';
  created_at: string;
};

export type Coupon = {
  id: string;
  code: string;
  description: string;
  discount_type: 'percent' | 'fixed';
  discount_value: number;
  max_uses: number | null;
  uses_count: number;
  expires_at: string | null;
  is_active: boolean;
  apply_to_all: boolean;
  created_at: string;
};

export type MemberTag = {
  id: string;
  name: string;
  color: string;
  icon_url: string | null;
  created_at: string;
};

export type ProfileTag = {
  id: string;
  user_id: string;
  tag_id: string;
  created_at: string;
};
