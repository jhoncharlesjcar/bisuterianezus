-- =============================================================================
-- TIKTOK: conexión de la cuenta y caché de sus videos (Display API)
-- Idempotente. Ejecutar completo en Supabase → SQL Editor.
--
-- - tiktok_connection: una sola fila con los tokens OAuth de la cuenta conectada.
--   RLS activo y SIN políticas: solo el servidor (service role) puede leerla.
--   Los tokens nunca llegan al navegador.
-- - tiktok_videos: los videos de la cuenta con portada, título y métricas, para
--   elegir en el Studio cuáles se muestran en Nezus Reels. También solo servidor.
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.tiktok_connection (
    id                  BOOLEAN PRIMARY KEY DEFAULT true CHECK (id),   -- una sola fila
    open_id             TEXT NOT NULL,
    display_name        TEXT,
    avatar_url          TEXT,
    access_token        TEXT NOT NULL,
    refresh_token       TEXT NOT NULL,
    scope               TEXT,
    expires_at          TIMESTAMPTZ NOT NULL,
    refresh_expires_at  TIMESTAMPTZ NOT NULL,
    connected_by        UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    last_synced_at      TIMESTAMPTZ,
    last_sync_error     TEXT,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.tiktok_videos (
    id                TEXT PRIMARY KEY,               -- id del video en TikTok
    title             TEXT,
    description       TEXT,
    cover_image_url   TEXT,                           -- firmada por TikTok: caduca, se renueva al sincronizar
    share_url         TEXT,
    embed_link        TEXT,
    duration          INTEGER,
    view_count        BIGINT NOT NULL DEFAULT 0,
    like_count        BIGINT NOT NULL DEFAULT 0,
    comment_count     BIGINT NOT NULL DEFAULT 0,
    share_count       BIGINT NOT NULL DEFAULT 0,
    created_on_tiktok TIMESTAMPTZ,
    synced_at         TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_tiktok_videos_views ON public.tiktok_videos (view_count DESC);

ALTER TABLE public.tiktok_connection ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tiktok_videos ENABLE ROW LEVEL SECURITY;

-- Sin políticas a propósito: anon y authenticated no ven nada; el service role sí.
REVOKE ALL ON public.tiktok_connection FROM anon, authenticated;
REVOKE ALL ON public.tiktok_videos FROM anon, authenticated;
