-- Create Video Commerce Tables and Security Policies
-- Migration: 20260710_video_commerce_tables.sql

-- 1. Helper function to check if the caller is an administrator
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  is_adm boolean;
BEGIN
  -- Check if user is authenticated and exists in admin_roles
  SELECT EXISTS (
    SELECT 1 FROM public.admin_roles WHERE user_id = auth.uid()
  ) INTO is_adm;

  -- Fallback: Check profiles table role
  IF NOT COALESCE(is_adm, false) THEN
    SELECT (role = 'admin') FROM public.profiles WHERE id = auth.uid() INTO is_adm;
  END IF;

  RETURN COALESCE(is_adm, false);
END;
$$;

-- 2. Create 'videos' table
CREATE TABLE IF NOT EXISTS public.videos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  source text NOT NULL DEFAULT 'tiktok' CHECK (source IN ('tiktok', 'reels', 'shorts', 'custom')),
  video_url text NOT NULL,
  external_id text NOT NULL,
  thumbnail_url text NOT NULL,
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  publish_at timestamp with time zone NOT NULL DEFAULT now(),
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

-- 3. Create 'video_products' relational table (Many-to-Many)
CREATE TABLE IF NOT EXISTS public.video_products (
  video_id uuid REFERENCES public.videos(id) ON DELETE CASCADE,
  product_id uuid REFERENCES public.products(id) ON DELETE CASCADE,
  sort_order integer NOT NULL DEFAULT 1 CHECK (sort_order BETWEEN 1 AND 5),
  PRIMARY KEY (video_id, product_id)
);

-- 4. Enable Row Level Security (RLS)
ALTER TABLE public.videos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.video_products ENABLE ROW LEVEL SECURITY;

-- 5. Policies for 'videos' table

-- Read policy: Public can read published videos with a publication date in the past
CREATE POLICY "Allow public read for published videos" ON public.videos
  FOR SELECT
  USING (status = 'published' AND publish_at <= now());

-- Admin CRUD policy: Admins can do any operation on videos
CREATE POLICY "Allow admin full access to videos" ON public.videos
  FOR ALL
  USING (public.is_admin());

-- 6. Policies for 'video_products' table

-- Read policy: Public can read product associations if the corresponding video is published
CREATE POLICY "Allow public read for published video associations" ON public.video_products
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.videos v
      WHERE v.id = video_products.video_id
        AND v.status = 'published'
        AND v.publish_at <= now()
    )
  );

-- Admin CRUD policy: Admins can do any operation on video associations
CREATE POLICY "Allow admin full access to video associations" ON public.video_products
  FOR ALL
  USING (public.is_admin());
