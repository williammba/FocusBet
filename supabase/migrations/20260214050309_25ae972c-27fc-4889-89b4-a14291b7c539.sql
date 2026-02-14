-- Drop RLS policies on favorites table
DROP POLICY IF EXISTS "Users can add favorites" ON public.favorites;
DROP POLICY IF EXISTS "Users can delete own favorites" ON public.favorites;
DROP POLICY IF EXISTS "Users can view own favorites" ON public.favorites;

-- Drop the favorites table
DROP TABLE IF EXISTS public.favorites;