-- Add is_deleted column to products
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS is_deleted boolean DEFAULT false;

-- Update the view or policies if needed, but the application layer will filter WHERE is_deleted = false
