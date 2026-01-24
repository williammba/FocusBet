-- Create enum for user roles
CREATE TYPE public.app_role AS ENUM ('admin', 'user');

-- Create enum for sports
CREATE TYPE public.sport_type AS ENUM ('football', 'basketball');

-- Create enum for confidence levels
CREATE TYPE public.confidence_level AS ENUM ('low', 'medium', 'high');

-- Create enum for pick status
CREATE TYPE public.pick_status AS ENUM ('pending', 'won', 'lost', 'void');

-- Create picks table
CREATE TABLE public.picks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    sport sport_type NOT NULL,
    home_team TEXT NOT NULL,
    away_team TEXT NOT NULL,
    league TEXT NOT NULL,
    match_date TIMESTAMP WITH TIME ZONE NOT NULL,
    bet_type TEXT NOT NULL,
    odds DECIMAL(5,2) NOT NULL,
    confidence confidence_level NOT NULL DEFAULT 'medium',
    analysis TEXT,
    status pick_status NOT NULL DEFAULT 'pending',
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create user_roles table for admin management
CREATE TABLE public.user_roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    role app_role NOT NULL DEFAULT 'user',
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    UNIQUE (user_id, role)
);

-- Create favorites table
CREATE TABLE public.favorites (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    pick_id UUID REFERENCES public.picks(id) ON DELETE CASCADE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    UNIQUE (user_id, pick_id)
);

-- Enable Row Level Security
ALTER TABLE public.picks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.favorites ENABLE ROW LEVEL SECURITY;

-- Create security definer function to check roles (prevents RLS recursion)
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role = _role
  )
$$;

-- RLS Policies for picks table
-- Everyone can read picks (public pronostics)
CREATE POLICY "Anyone can view picks"
ON public.picks
FOR SELECT
USING (true);

-- Only admins can insert picks
CREATE POLICY "Admins can insert picks"
ON public.picks
FOR INSERT
TO authenticated
WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Only admins can update picks
CREATE POLICY "Admins can update picks"
ON public.picks
FOR UPDATE
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

-- Only admins can delete picks
CREATE POLICY "Admins can delete picks"
ON public.picks
FOR DELETE
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

-- RLS Policies for user_roles table
-- Users can view their own roles
CREATE POLICY "Users can view own roles"
ON public.user_roles
FOR SELECT
TO authenticated
USING (user_id = auth.uid());

-- RLS Policies for favorites table
-- Users can view their own favorites
CREATE POLICY "Users can view own favorites"
ON public.favorites
FOR SELECT
TO authenticated
USING (user_id = auth.uid());

-- Users can add their own favorites
CREATE POLICY "Users can add favorites"
ON public.favorites
FOR INSERT
TO authenticated
WITH CHECK (user_id = auth.uid());

-- Users can remove their own favorites
CREATE POLICY "Users can delete own favorites"
ON public.favorites
FOR DELETE
TO authenticated
USING (user_id = auth.uid());

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Create trigger for automatic timestamp updates on picks
CREATE TRIGGER update_picks_updated_at
BEFORE UPDATE ON public.picks
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();