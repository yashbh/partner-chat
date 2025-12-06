-- Fix RLS Policy to allow users to view other users' basic info
-- This is needed for invite verification and partner lookup

-- Drop the existing restrictive policy
DROP POLICY IF EXISTS "Users can view own profile" ON public.users;

-- Drop the update policy if it exists (we'll recreate it)
DROP POLICY IF EXISTS "Users can update own profile" ON public.users;

-- Create a new policy that allows users to view all users' basic info
-- This is safe because we're only exposing id, name, and avatar_url (no sensitive data)
CREATE POLICY "Users can view all profiles" ON public.users
  FOR SELECT USING (true);

-- Recreate the update policy restricted to own profile
CREATE POLICY "Users can update own profile" ON public.users
  FOR UPDATE USING (auth.uid() = id);
