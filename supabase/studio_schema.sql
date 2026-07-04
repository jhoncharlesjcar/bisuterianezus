-- ============================================
-- NEZUS EXPERIENCE STUDIO — Database Schema
-- Run after schema.sql
-- ============================================

-- ============================================
-- STUDIO CONFIG — Active published config
-- ============================================
CREATE TABLE IF NOT EXISTS studio_config (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    key VARCHAR(100) UNIQUE NOT NULL,       -- 'theme', 'header', 'hero', 'sections', 'seo'
    value JSONB NOT NULL DEFAULT '{}',
    published_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    published_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- STUDIO DRAFTS — Work in progress drafts
-- ============================================
CREATE TABLE IF NOT EXISTS studio_drafts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    key VARCHAR(100) NOT NULL,
    value JSONB NOT NULL DEFAULT '{}',
    created_by UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(key, created_by)
);

-- ============================================
-- STUDIO VERSIONS — Full config history
-- ============================================
CREATE TABLE IF NOT EXISTS studio_versions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    config_snapshot JSONB NOT NULL,
    label VARCHAR(200),                     -- Optional label, e.g. "Black Friday 2025"
    auto_saved BOOLEAN DEFAULT false,       -- true = auto-save, false = manual publish
    created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- STUDIO THEMES — Saved theme presets
-- ============================================
CREATE TABLE IF NOT EXISTS studio_themes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) NOT NULL,
    slug VARCHAR(100) UNIQUE NOT NULL,
    preview_color VARCHAR(20) DEFAULT '#000000',
    config JSONB NOT NULL DEFAULT '{}',
    is_system BOOLEAN DEFAULT false,        -- true = built-in preset
    created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- STUDIO MEDIA — Media library
-- ============================================
CREATE TABLE IF NOT EXISTS studio_media (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    filename VARCHAR(255) NOT NULL,
    original_name VARCHAR(255),
    url TEXT NOT NULL,
    type VARCHAR(50) DEFAULT 'image',       -- 'image', 'video', 'svg', 'font'
    mime_type VARCHAR(100),
    size_bytes INTEGER,
    width INTEGER,
    height INTEGER,
    alt_text TEXT,
    tags TEXT[] DEFAULT '{}',
    uploaded_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_studio_config_key ON studio_config(key);
CREATE INDEX IF NOT EXISTS idx_studio_drafts_key_user ON studio_drafts(key, created_by);
CREATE INDEX IF NOT EXISTS idx_studio_versions_created ON studio_versions(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_studio_themes_slug ON studio_themes(slug);
CREATE INDEX IF NOT EXISTS idx_studio_media_type ON studio_media(type);
CREATE INDEX IF NOT EXISTS idx_studio_media_uploaded_by ON studio_media(uploaded_by);

-- Updated_at triggers
CREATE TRIGGER update_studio_config_updated_at
    BEFORE UPDATE ON studio_config
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_studio_drafts_updated_at
    BEFORE UPDATE ON studio_drafts
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- ROW LEVEL SECURITY
-- ============================================

ALTER TABLE studio_config ENABLE ROW LEVEL SECURITY;
ALTER TABLE studio_drafts ENABLE ROW LEVEL SECURITY;
ALTER TABLE studio_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE studio_themes ENABLE ROW LEVEL SECURITY;
ALTER TABLE studio_media ENABLE ROW LEVEL SECURITY;

-- studio_config: public read (storefront uses it), admin write
CREATE POLICY "Studio config is publicly readable" ON studio_config
    FOR SELECT USING (true);

CREATE POLICY "Admins can manage studio config" ON studio_config
    FOR ALL USING (
        EXISTS (SELECT 1 FROM admin_roles WHERE user_id = auth.uid())
    );

-- studio_drafts: admin only
CREATE POLICY "Admins can manage studio drafts" ON studio_drafts
    FOR ALL USING (
        EXISTS (SELECT 1 FROM admin_roles WHERE user_id = auth.uid())
    );

-- studio_versions: admin only
CREATE POLICY "Admins can manage studio versions" ON studio_versions
    FOR ALL USING (
        EXISTS (SELECT 1 FROM admin_roles WHERE user_id = auth.uid())
    );

-- studio_themes: public read, admin write
CREATE POLICY "Studio themes are publicly readable" ON studio_themes
    FOR SELECT USING (true);

CREATE POLICY "Admins can manage studio themes" ON studio_themes
    FOR ALL USING (
        EXISTS (SELECT 1 FROM admin_roles WHERE user_id = auth.uid())
    );

-- studio_media: admin only
CREATE POLICY "Admins can manage studio media" ON studio_media
    FOR ALL USING (
        EXISTS (SELECT 1 FROM admin_roles WHERE user_id = auth.uid())
    );

-- ============================================
-- SEED: Default system theme presets
-- ============================================

INSERT INTO studio_themes (name, slug, preview_color, is_system, config) VALUES
(
    'Luxury Black',
    'luxury-black',
    '#000000',
    true,
    '{
        "colors": {
            "primary": "#D4AF37",
            "secondary": "#1a1a1a",
            "accent": "#C9A84C",
            "background": "#ffffff",
            "foreground": "#0a0a0a",
            "muted": "#f5f5f5",
            "border": "#e5e5e5"
        },
        "typography": {
            "fontSerif": "Cormorant Garamond",
            "fontSans": "Inter",
            "scaleBase": 16
        },
        "spacing": {
            "base": 4,
            "containerMax": "1440px",
            "sectionPaddingY": "6rem"
        },
        "radius": {
            "sm": "0px",
            "md": "0px",
            "lg": "0px",
            "full": "9999px"
        },
        "animation": {
            "durationBase": "0.4s",
            "easeLuxury": "cubic-bezier(0.16, 1, 0.3, 1)"
        }
    }'::jsonb
),
(
    'Rose Gold',
    'rose-gold',
    '#B76E79',
    true,
    '{
        "colors": {
            "primary": "#B76E79",
            "secondary": "#2d1f22",
            "accent": "#E8A598",
            "background": "#fdf8f8",
            "foreground": "#1a0f11",
            "muted": "#f5eeee",
            "border": "#e8d5d5"
        },
        "typography": {
            "fontSerif": "Playfair Display",
            "fontSans": "Lato",
            "scaleBase": 16
        },
        "spacing": {
            "base": 4,
            "containerMax": "1440px",
            "sectionPaddingY": "6rem"
        },
        "radius": {
            "sm": "4px",
            "md": "8px",
            "lg": "16px",
            "full": "9999px"
        },
        "animation": {
            "durationBase": "0.5s",
            "easeLuxury": "cubic-bezier(0.16, 1, 0.3, 1)"
        }
    }'::jsonb
),
(
    'Minimal',
    'minimal',
    '#f5f5f5',
    true,
    '{
        "colors": {
            "primary": "#171717",
            "secondary": "#404040",
            "accent": "#525252",
            "background": "#ffffff",
            "foreground": "#0a0a0a",
            "muted": "#fafafa",
            "border": "#e5e5e5"
        },
        "typography": {
            "fontSerif": "DM Serif Display",
            "fontSans": "DM Sans",
            "scaleBase": 16
        },
        "spacing": {
            "base": 4,
            "containerMax": "1280px",
            "sectionPaddingY": "5rem"
        },
        "radius": {
            "sm": "2px",
            "md": "4px",
            "lg": "8px",
            "full": "9999px"
        },
        "animation": {
            "durationBase": "0.3s",
            "easeLuxury": "cubic-bezier(0.25, 0.46, 0.45, 0.94)"
        }
    }'::jsonb
)
ON CONFLICT (slug) DO NOTHING;
