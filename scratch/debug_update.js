
const { createClient } = require('@supabase/supabase-js')
require('dotenv').config({ path: '.env.local' })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl || !supabaseKey) {
  console.error('Missing Supabase credentials')
  process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseKey)

async function debugUpdate() {
  console.log('--- Buscando pedido 8C8E7B8E ---')
  
  const { data: orders, error: searchError } = await supabase
    .from('orders')
    .select('id, status')
    .ilike('id', '8C8E7B8E%')

  if (searchError) {
    console.error('Error buscando pedido:', searchError)
    return
  }

  if (!orders || orders.length === 0) {
    console.log('No se encontró el pedido con ese prefijo.')
    return
  }

  const order = orders[0]
  console.log('Pedido encontrado:', order)

  console.log('--- Intentando actualizar a "cancelled" ---')
  const { data, error } = await supabase
    .from('orders')
    .update({ status: 'cancelled', updated_at: new Date().toISOString() })
    .eq('id', order.id)
    .select()

  if (error) {
    console.error('ERROR EN UPDATE:', error)
    console.error('Detalle del error:', JSON.stringify(error, null, 2))
  } else {
    console.log('UPDATE EXITOSO:', data)
  }
}

debugUpdate()
