"use client"

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react"
import { useAuth } from "@/lib/auth-context"
import type { AdminAccess, AdminCapability } from "@/lib/admin-access"

interface AdminContextType {
    isAdmin: boolean
    isSuperAdmin: boolean
    /** Role and sections of the panel this user may open */
    access: AdminAccess | null
    can: (capability: AdminCapability) => boolean
    permissions: string[]
    loading: boolean
    refresh: () => Promise<void>
}

const AdminContext = createContext<AdminContextType | undefined>(undefined)

export function AdminProvider({ children }: { children: ReactNode }) {
    const { user, loading: authLoading } = useAuth()
    const userId = user?.id ?? null
    const [access, setAccess] = useState<AdminAccess | null>(null)
    const [loading, setLoading] = useState(true)
    const requestId = useRef(0)

    // The server reads the session cookie, so it is asked even before (or without) the
    // browser client knowing the user: no "Acceso denegado" while the session loads.
    const fetchAccess = useCallback(async () => {
        const id = ++requestId.current
        setLoading(true)
        try {
            const response = await fetch("/api/admin/check", { cache: "no-store" })
            const data = response.ok ? await response.json() : null
            if (id === requestId.current) setAccess(data?.access ?? null)
        } catch (error) {
            console.error("Error checking admin role:", error)
            if (id === requestId.current) setAccess(null)
        } finally {
            if (id === requestId.current) setLoading(false)
        }
    }, [])

    useEffect(() => {
        if (authLoading) return
        fetchAccess()
    }, [authLoading, userId, fetchAccess])

    const value: AdminContextType = {
        isAdmin: !!access,
        isSuperAdmin: !!access?.isSuperAdmin,
        access,
        can: (capability) => !!access && access.capabilities.includes(capability),
        permissions: access?.capabilities ?? [],
        loading: loading || authLoading,
        refresh: fetchAccess,
    }

    return <AdminContext.Provider value={value}>{children}</AdminContext.Provider>
}

export function useAdmin() {
    const context = useContext(AdminContext)
    if (context === undefined) {
        throw new Error("useAdmin must be used within an AdminProvider")
    }
    return context
}
