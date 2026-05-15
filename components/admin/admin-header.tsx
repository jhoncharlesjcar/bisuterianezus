"use client"

import { ReactNode } from "react"
import { cn } from "@/lib/utils"

interface AdminHeaderProps {
    title: string
    subtitle?: string
    description?: string
    icon?: ReactNode
    actions?: ReactNode
    className?: string
}

export function AdminHeader({ title, subtitle, description, icon, actions, className }: AdminHeaderProps) {
    const sub = subtitle || description
    return (
        <div className={cn("flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10 admin-animate-in", className)}>
            <div className="flex items-center gap-4">
                {icon && (
                    <div className="h-12 w-12 rounded-2xl bg-amber-500/10 flex items-center justify-center text-amber-500 border border-amber-500/20 shadow-[0_0_15px_rgba(245,158,11,0.1)]">
                        {icon}
                    </div>
                )}
                <div className="space-y-1">
                    <h1 className="text-3xl font-serif font-light tracking-tight text-black uppercase">{title}</h1>
                    {sub && <p className="text-black/60 text-sm font-light tracking-wide">{sub}</p>}
                </div>
            </div>
            
            {actions && (
                <div className="flex items-center gap-3">
                    {actions}
                </div>
            )}
        </div>
    )
}
