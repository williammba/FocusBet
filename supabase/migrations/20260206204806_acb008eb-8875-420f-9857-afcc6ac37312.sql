
-- Change confidence column from enum to integer (0-100)
-- First, convert existing data
ALTER TABLE public.picks 
  ALTER COLUMN confidence DROP DEFAULT;

ALTER TABLE public.picks 
  ALTER COLUMN confidence TYPE integer 
  USING CASE 
    WHEN confidence::text = 'low' THEN 25
    WHEN confidence::text = 'medium' THEN 50
    WHEN confidence::text = 'high' THEN 75
    ELSE 50
  END;

ALTER TABLE public.picks 
  ALTER COLUMN confidence SET DEFAULT 50;

-- Add a check constraint for valid range
ALTER TABLE public.picks 
  ADD CONSTRAINT confidence_range CHECK (confidence >= 0 AND confidence <= 100);
