-- Add explicit deny policies for INSERT, UPDATE, DELETE on user_roles table
-- This prevents any unauthorized role modifications

-- Deny all INSERTs - only system/service role can add roles
CREATE POLICY "Deny all inserts on user_roles" 
ON public.user_roles 
FOR INSERT 
TO authenticated 
WITH CHECK (false);

-- Deny all UPDATEs - roles should never be modified by users
CREATE POLICY "Deny all updates on user_roles" 
ON public.user_roles 
FOR UPDATE 
TO authenticated 
USING (false);

-- Deny all DELETEs - users cannot delete their own roles
CREATE POLICY "Deny all deletes on user_roles" 
ON public.user_roles 
FOR DELETE 
TO authenticated 
USING (false);

-- Restrict picks to authenticated users only (optional security improvement)
DROP POLICY IF EXISTS "Anyone can view picks" ON public.picks;

CREATE POLICY "Authenticated users can view picks" 
ON public.picks 
FOR SELECT 
TO authenticated
USING (true);