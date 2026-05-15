const { createClient } = require('@supabase/supabase-js')
require('dotenv').config({ path: '.env.local' })

async function initConfigTable() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!supabaseUrl || !supabaseKey) {
    console.error('❌ Error: Faltan variables de entorno en .env.local')
    process.exit(1)
  }

  const supabase = createClient(supabaseUrl, supabaseKey)

  console.log('⏳ Verificando tabla site_config...')
  
  // Intentar leer para ver si existe
  const { error } = await supabase.from('site_config').select('id').limit(1)
  
  if (error && error.code === '42P01') {
    console.log('🚀 La tabla no existe. Es necesario crearla en el SQL Editor de Supabase.')
    console.log('Copia y pega este código en Supabase > SQL Editor:')
    console.log(`
--------------------------------------------------
-- TABLA DE CONFIGURACIÓN GLOBAL
--------------------------------------------------
CREATE TABLE IF NOT EXISTS site_config (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    whatsapp_number TEXT,
    contact_email TEXT,
    instagram_url TEXT,
    facebook_url TEXT,
    tiktok_url TEXT,
    address TEXT,
    shipping_policy TEXT,
    return_policy TEXT,
    terms_conditions TEXT,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Habilitar RLS
ALTER TABLE site_config ENABLE ROW LEVEL SECURITY;

-- Política de lectura pública (para la web)
CREATE POLICY "Configuración visible para todos" ON site_config
FOR SELECT USING (true);

-- Política de edición para admins
CREATE POLICY "Admins pueden gestionar configuración" ON site_config
FOR ALL USING (
    EXISTS (SELECT 1 FROM admin_roles WHERE user_id = auth.uid())
);

-- Trigger para updated_at
CREATE TRIGGER set_updated_at_site_config
BEFORE UPDATE ON site_config
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Insertar fila inicial si no existe
INSERT INTO site_config (whatsapp_number, contact_email)
SELECT '', ''
WHERE NOT EXISTS (SELECT 1 FROM site_config);
--------------------------------------------------
    `)
  } else if (!error) {
    console.log('✅ La tabla site_config ya existe y está lista.')
  } else {
    console.error('❌ Error inesperado:', error)
  }
}

initConfigTable()
