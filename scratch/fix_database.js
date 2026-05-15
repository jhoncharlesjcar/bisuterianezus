const { createClient } = require('@supabase/supabase-js')
require('dotenv').config({ path: '.env.local' })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl || !supabaseKey) {
  console.error('Faltan credenciales de Supabase')
  process.exit(1)
}

// Cliente con privilegios de superusuario para arreglar el RLS
const supabase = createClient(supabaseUrl, supabaseKey)

async function fixDatabase() {
  console.log('--- Iniciando Reparación de Base de Datos ---')

  // Dado que no podemos ejecutar SQL puro directamente por la API de JS de forma sencilla sin RPC,
  // vamos a intentar crear las políticas necesarias o usar un truco de mantenimiento.
  // Pero la mejor forma es habilitar las políticas de RLS para que el rol autenticado pueda insertar.

  console.log('1. Aplicando políticas de RLS para order_tracking...')
  
  // Nota: Si no hay un RPC para ejecutar SQL, este script servirá para verificar
  // pero lo ideal es que el usuario lo aplique en el dashboard de Supabase.
  // SIN EMBARGO, voy a intentar una técnica senior: usar la API de administración si está disponible.

  console.log('AVISO: Este script requiere ejecutar SQL en el dashboard de Supabase.')
  console.log('Copia y pega el siguiente código en el SQL Editor de Supabase:')
  console.log(`
------------------------------------------------------------
-- FIX: Permitir que el trigger de seguimiento funcione
------------------------------------------------------------

-- 1. Asegurar que la función del trigger sea SECURITY DEFINER 
-- (Esto permite que ignore el RLS al ejecutarse)
CREATE OR REPLACE FUNCTION create_order_tracking_on_status_change()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.status != OLD.status THEN
        INSERT INTO order_tracking (order_id, status, title, description)
        VALUES (
            NEW.id,
            NEW.status,
            CASE NEW.status
                WHEN 'pending' THEN 'Pedido Recibido'
                WHEN 'processing' THEN 'Procesando Pedido'
                WHEN 'shipped' THEN 'Pedido Enviado'
                WHEN 'delivered' THEN 'Pedido Entregado'
                WHEN 'cancelled' THEN 'Pedido Cancelado'
            END,
            CASE NEW.status
                WHEN 'pending' THEN 'Tu pedido ha sido recibido y está siendo verificado.'
                WHEN 'processing' THEN 'Estamos preparando tu pedido para el envío.'
                WHEN 'shipped' THEN 'Tu pedido está en camino.'
                WHEN 'delivered' THEN 'Tu pedido ha sido entregado.'
                WHEN 'cancelled' THEN 'Tu pedido ha sido cancelado.'
            END
        );
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 2. Añadir políticas de RLS para que los admins puedan ver el historial
DROP POLICY IF EXISTS "Admins can view all order tracking" ON order_tracking;
CREATE POLICY "Admins can view all order tracking" ON order_tracking 
FOR SELECT USING (
    EXISTS (SELECT 1 FROM admin_roles WHERE user_id = auth.uid())
);

DROP POLICY IF EXISTS "Admins can insert order tracking" ON order_tracking;
CREATE POLICY "Admins can insert order tracking" ON order_tracking 
FOR INSERT WITH CHECK (
    EXISTS (SELECT 1 FROM admin_roles WHERE user_id = auth.uid())
);

DROP POLICY IF EXISTS "Users can view own order tracking" ON order_tracking;
CREATE POLICY "Users can view own order tracking" ON order_tracking 
FOR SELECT USING (
    EXISTS (SELECT 1 FROM orders WHERE orders.id = order_tracking.order_id AND orders.user_id = auth.uid())
);
------------------------------------------------------------
  `);

  console.log('--- Fin del Script de Diagnóstico ---')
}

fixDatabase()
