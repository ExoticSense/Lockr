-- Lockr Supabase Schema
-- Run this in your Supabase project's SQL Editor

-- 1. Create the Users Table
CREATE TABLE public.users (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  username TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. Create the Vault Items Table
CREATE TABLE public.vault_items (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  site_name TEXT NOT NULL,
  site_url TEXT,
  username_email TEXT,
  encrypted_data TEXT NOT NULL,
  iv TEXT NOT NULL,
  tag TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Note: In this architecture, we use a custom Express backend to handle auth 
-- rather than Supabase Auth. The Express server should connect using the 
-- service_role key to bypass RLS, or RLS should be completely disabled for these tables 
-- if accessed via anon key (not recommended).
