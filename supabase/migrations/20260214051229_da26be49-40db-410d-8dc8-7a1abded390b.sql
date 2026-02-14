-- Add English translation columns to picks
ALTER TABLE public.picks ADD COLUMN IF NOT EXISTS bet_type_en text;
ALTER TABLE public.picks ADD COLUMN IF NOT EXISTS analysis_en text;

-- Add English translation columns to coupons
ALTER TABLE public.coupons ADD COLUMN IF NOT EXISTS name_en text;
ALTER TABLE public.coupons ADD COLUMN IF NOT EXISTS description_en text;