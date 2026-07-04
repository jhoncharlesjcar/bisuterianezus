-- ============================================
-- NEZUS EXPERIENCE STUDIO — Scheduled Publishes
-- Run in Supabase SQL Editor to enable Phase 3 Scheduled Publish
-- ============================================

CREATE TABLE IF NOT EXISTS studio_scheduled_publishes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    config_snapshot JSONB NOT NULL,
    publish_at TIMESTAMP WITH TIME ZONE NOT NULL,
    label VARCHAR(200),
    status VARCHAR(50) DEFAULT 'pending', -- 'pending', 'published', 'cancelled'
    created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_studio_scheduled_publish_at ON studio_scheduled_publishes(publish_at) WHERE status = 'pending';

-- Enable RLS
ALTER TABLE studio_scheduled_publishes ENABLE ROW LEVEL SECURITY;

-- Policies for Authenticated Users (Admins)
CREATE POLICY "Permitir lectura a usuarios autenticados" ON studio_scheduled_publishes
    FOR SELECT TO authenticated USING (true);

CREATE POLICY "Permitir insercion a usuarios autenticados" ON studio_scheduled_publishes
    FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "Permitir actualizacion a usuarios autenticados" ON studio_scheduled_publishes
    FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "Permitir borrado a usuarios autenticados" ON studio_scheduled_publishes
    FOR DELETE TO authenticated USING (true);
