import { createClient } from "@/lib/supabase/server"

export async function logAuditAction({
    action,
    entity_type,
    entity_id,
    details,
    user_id
}: {
    action: 'CREATE' | 'UPDATE' | 'DELETE' | 'LOGIN'
    entity_type: 'PRODUCT' | 'COUPON' | 'CATEGORY' | 'CONFIG' | 'ORDER' | 'AUTH'
    entity_id?: string
    details?: string
    user_id?: string
}) {
    try {
        const supabase = await createClient()
        
        const { error } = await supabase
            .from('site_audit_logs')
            .insert({
                action,
                entity_type,
                entity_id,
                details,
                user_id,
                created_at: new Date().toISOString()
            })

        if (error) console.error("Audit log error:", error)
    } catch (err) {
        console.error("Failed to log audit action:", err)
    }
}
