import { createAdminClient } from "@/lib/supabase/admin"

export async function logAuditAction({
    action,
    entity_type,
    entity_id,
    details,
    user_id
}: {
    // NOTE: internal note of the team on an order (shown in the order's history)
    action: 'CREATE' | 'UPDATE' | 'DELETE' | 'LOGIN' | 'NOTE'
    entity_type: 'PRODUCT' | 'COUPON' | 'CATEGORY' | 'CONFIG' | 'ORDER' | 'AUTH'
    entity_id?: string
    details?: string
    user_id?: string
}) {
    try {
        // Only called from admin routes after requireAdmin(); the service client avoids RLS gaps on the log table
        const supabase = createAdminClient()
        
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
