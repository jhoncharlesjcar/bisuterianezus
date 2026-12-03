-- =============================================================================
-- LIBRO DE RECLAMACIONES VIRTUAL (Ley 29571, D.S. 011-2011-PCM y D.S. 101-2022-PCM)
-- y registro de aceptación de Términos en los pedidos.
-- Idempotente. Ejecutar completo en Supabase → SQL Editor.
-- =============================================================================

CREATE SEQUENCE IF NOT EXISTS public.complaint_number_seq;

CREATE TABLE IF NOT EXISTS public.complaints (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    -- Número correlativo de la hoja: LR-2026-000001
    complaint_number TEXT NOT NULL UNIQUE DEFAULT (
        'LR-' || to_char(NOW() AT TIME ZONE 'America/Lima', 'YYYY') || '-' ||
        lpad(nextval('public.complaint_number_seq')::TEXT, 6, '0')
    ),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    -- 1. Consumidor reclamante
    consumer_name TEXT NOT NULL,
    document_type TEXT NOT NULL CHECK (document_type IN ('DNI', 'CE', 'Pasaporte', 'RUC')),
    document_number TEXT NOT NULL,
    address TEXT NOT NULL,
    phone TEXT,
    email TEXT NOT NULL,
    is_minor BOOLEAN NOT NULL DEFAULT false,
    guardian_name TEXT,

    -- 2. Bien contratado
    item_type TEXT NOT NULL CHECK (item_type IN ('producto', 'servicio')),
    order_number TEXT,
    amount NUMERIC(10, 2),
    item_description TEXT NOT NULL,

    -- 3. Detalle de la reclamación y pedido del consumidor
    complaint_type TEXT NOT NULL CHECK (complaint_type IN ('reclamo', 'queja')),
    detail TEXT NOT NULL,
    consumer_request TEXT NOT NULL,

    -- 4. Observaciones y acciones del proveedor
    status TEXT NOT NULL DEFAULT 'pendiente' CHECK (status IN ('pendiente', 'en_proceso', 'respondido')),
    response_due_date DATE NOT NULL,
    provider_response TEXT,
    responded_at TIMESTAMPTZ,
    responded_by UUID REFERENCES auth.users(id) ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS idx_complaints_status_due ON public.complaints (status, response_due_date);
CREATE INDEX IF NOT EXISTS idx_complaints_created_at ON public.complaints (created_at DESC);

ALTER TABLE public.complaints ENABLE ROW LEVEL SECURITY;

-- El público registra hojas solo a través de /api/reclamaciones (service role, con validación
-- y rate limit). Solo los administradores leen y responden.
DROP POLICY IF EXISTS "Admins read complaints" ON public.complaints;
CREATE POLICY "Admins read complaints" ON public.complaints
    FOR SELECT TO authenticated
    USING (EXISTS (SELECT 1 FROM public.admin_roles WHERE user_id = auth.uid()));

DROP POLICY IF EXISTS "Admins answer complaints" ON public.complaints;
CREATE POLICY "Admins answer complaints" ON public.complaints
    FOR UPDATE TO authenticated
    USING (EXISTS (SELECT 1 FROM public.admin_roles WHERE user_id = auth.uid()))
    WITH CHECK (EXISTS (SELECT 1 FROM public.admin_roles WHERE user_id = auth.uid()));

-- Las hojas no se borran: el registro debe conservarse al menos 2 años.

-- Aceptación de Términos y Política de Privacidad en cada pedido (Ley 29733)
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS terms_accepted_at TIMESTAMPTZ;
