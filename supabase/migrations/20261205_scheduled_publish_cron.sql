-- =============================================================================
-- STUDIO: publicaciones programadas al minuto (pg_cron)
-- Idempotente. Ejecutar completo en Supabase → SQL Editor.
--
-- Antes: el cron de Vercel corría una vez al día (00:00 UTC = 19:00 Lima) y
-- publicaba la configuración COMPLETA guardada al programar, pisando cualquier
-- cambio publicado entre medias.
-- Ahora: pg_cron revisa cada minuto y aplica solo los módulos que cambiaron
-- (config_snapshot guarda únicamente esas claves; changed_keys las lista).
-- La tienda refresca la configuración en caché en 5 minutos como máximo.
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS pg_cron;

ALTER TABLE public.studio_scheduled_publishes
    ADD COLUMN IF NOT EXISTS changed_keys TEXT[],
    ADD COLUMN IF NOT EXISTS published_at TIMESTAMPTZ,
    ADD COLUMN IF NOT EXISTS last_error TEXT;

CREATE OR REPLACE FUNCTION public.run_due_studio_publishes()
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    task RECORD;
    k TEXT;
    applied INTEGER := 0;
    full_config JSONB;
BEGIN
    FOR task IN
        SELECT * FROM public.studio_scheduled_publishes
        WHERE status = 'pending' AND publish_at <= now()
        ORDER BY publish_at
        FOR UPDATE SKIP LOCKED
    LOOP
        BEGIN
            -- Only the modules saved in the snapshot (the ones that changed when scheduling)
            FOR k IN SELECT jsonb_object_keys(task.config_snapshot)
            LOOP
                IF task.changed_keys IS NULL OR k = ANY (task.changed_keys) THEN
                    INSERT INTO public.studio_config (key, value, published_by, published_at)
                    VALUES (k, task.config_snapshot -> k, task.created_by, now())
                    ON CONFLICT (key) DO UPDATE
                        SET value = EXCLUDED.value,
                            published_by = EXCLUDED.published_by,
                            published_at = EXCLUDED.published_at;
                END IF;
            END LOOP;

            -- Version history keeps the full resulting config, like a manual publish
            SELECT jsonb_object_agg(key, value) INTO full_config FROM public.studio_config;
            INSERT INTO public.studio_versions (config_snapshot, label, auto_saved, created_by)
            VALUES (
                COALESCE(full_config, task.config_snapshot),
                'Programado: ' || COALESCE(NULLIF(task.label, ''), 'Publicación automática'),
                false,
                task.created_by
            );

            UPDATE public.studio_scheduled_publishes
            SET status = 'published', published_at = now(), last_error = NULL
            WHERE id = task.id;

            applied := applied + 1;
        EXCEPTION WHEN OTHERS THEN
            -- One broken task must not block the others; it stays visible with its error
            UPDATE public.studio_scheduled_publishes
            SET status = 'failed', last_error = SQLERRM
            WHERE id = task.id;
        END;
    END LOOP;

    RETURN applied;
END;
$$;

REVOKE ALL ON FUNCTION public.run_due_studio_publishes() FROM PUBLIC, anon, authenticated;

-- Cada minuto
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'nezus-studio-scheduled-publishes') THEN
        PERFORM cron.unschedule('nezus-studio-scheduled-publishes');
    END IF;
    PERFORM cron.schedule(
        'nezus-studio-scheduled-publishes',
        '* * * * *',
        'SELECT public.run_due_studio_publishes();'
    );
END $$;
