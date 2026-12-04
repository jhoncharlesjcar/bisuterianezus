"use client"

// Accessible replacement for window.confirm in the panel: a real dialog with a title,
// focus on the safe option, Escape to cancel and a clear name for the risky action.
//
//   const [confirm, confirmDialog] = useConfirm()
//   if (!(await confirm({ title: "¿Archivar?", confirmLabel: "Archivar", tone: "danger" }))) return
//   ...
//   return <>{...}{confirmDialog}</>

import { useCallback, useRef, useState, type ReactNode } from "react"
import * as AlertDialog from "@radix-ui/react-alert-dialog"
import { cn } from "@/lib/utils"

export interface ConfirmOptions {
    title: string
    description?: ReactNode
    confirmLabel?: string
    cancelLabel?: string
    tone?: "default" | "danger"
}

export function useConfirm(): [(options: ConfirmOptions) => Promise<boolean>, ReactNode] {
    const [options, setOptions] = useState<ConfirmOptions | null>(null)
    const resolver = useRef<((value: boolean) => void) | null>(null)

    const confirm = useCallback((next: ConfirmOptions) => {
        resolver.current?.(false)
        setOptions(next)
        return new Promise<boolean>((resolve) => {
            resolver.current = resolve
        })
    }, [])

    const close = (value: boolean) => {
        resolver.current?.(value)
        resolver.current = null
        setOptions(null)
    }

    const dialog = (
        <AlertDialog.Root open={!!options} onOpenChange={(open) => !open && close(false)}>
            <AlertDialog.Portal>
                <AlertDialog.Overlay className="fixed inset-0 z-[60] bg-black/40 backdrop-blur-sm" />
                <AlertDialog.Content className="fixed left-1/2 top-1/2 z-[60] w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 bg-white border border-black/10 shadow-2xl p-8 outline-none">
                    <AlertDialog.Title className="text-lg font-serif text-black leading-snug">{options?.title}</AlertDialog.Title>
                    {options?.description ? (
                        <AlertDialog.Description asChild>
                            <div className="text-sm text-black/70 mt-3 leading-relaxed">{options.description}</div>
                        </AlertDialog.Description>
                    ) : (
                        <AlertDialog.Description className="sr-only">Confirma o cancela la acción</AlertDialog.Description>
                    )}
                    <div className="flex flex-wrap justify-end gap-3 mt-8">
                        <AlertDialog.Cancel
                            className="h-11 px-5 text-[10px] uppercase tracking-widest font-bold border border-black/15 hover:border-black focus-visible:outline-2 focus-visible:outline-black"
                        >
                            {options?.cancelLabel ?? "Cancelar"}
                        </AlertDialog.Cancel>
                        <AlertDialog.Action
                            onClick={() => close(true)}
                            className={cn(
                                "h-11 px-5 text-[10px] uppercase tracking-widest font-bold text-white focus-visible:outline-2 focus-visible:outline-offset-2",
                                options?.tone === "danger" ? "bg-red-700 hover:bg-red-800 focus-visible:outline-red-700" : "bg-black hover:bg-black/85 focus-visible:outline-black",
                            )}
                        >
                            {options?.confirmLabel ?? "Confirmar"}
                        </AlertDialog.Action>
                    </div>
                </AlertDialog.Content>
            </AlertDialog.Portal>
        </AlertDialog.Root>
    )

    return [confirm, dialog]
}
