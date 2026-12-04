"use client"

// Accessible replacement for window.confirm in the panel: a real dialog with a title,
// focus on the safe option, Escape to cancel and a clear name for the risky action.
//
//   const [confirm, confirmDialog] = useConfirm()
//   if (!(await confirm({ title: "¿Archivar?", confirmLabel: "Archivar", tone: "danger" }))) return
//   ...
//   return <>{...}{confirmDialog}</>

import { useCallback, useId, useRef, useState, type ReactNode } from "react"
import * as AlertDialog from "@radix-ui/react-alert-dialog"
import { cn } from "@/lib/utils"

export interface ConfirmOptions {
    title: string
    description?: ReactNode
    confirmLabel?: string
    cancelLabel?: string
    tone?: "default" | "danger"
    /** For actions that are hard to undo: the confirm button stays off until this is typed */
    requireText?: string
}

export function useConfirm(): [(options: ConfirmOptions) => Promise<boolean>, ReactNode] {
    const [options, setOptions] = useState<ConfirmOptions | null>(null)
    const [typed, setTyped] = useState("")
    const inputId = useId()
    const resolver = useRef<((value: boolean) => void) | null>(null)

    const confirm = useCallback((next: ConfirmOptions) => {
        resolver.current?.(false)
        setTyped("")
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
                    {options?.requireText && (
                        <div className="mt-6">
                            <label htmlFor={inputId} className="block text-xs text-black/70 mb-2">
                                Para confirmar, escribe <strong className="font-semibold text-black">{options.requireText}</strong>
                            </label>
                            <input
                                id={inputId}
                                value={typed}
                                onChange={(e) => setTyped(e.target.value)}
                                autoComplete="off"
                                spellCheck={false}
                                className="w-full h-11 px-3 border border-black/20 text-sm focus:outline-none focus:border-black"
                            />
                        </div>
                    )}
                    <div className="flex flex-wrap justify-end gap-3 mt-8">
                        <AlertDialog.Cancel
                            className="h-11 px-5 text-[10px] uppercase tracking-widest font-bold border border-black/15 hover:border-black focus-visible:outline-2 focus-visible:outline-black"
                        >
                            {options?.cancelLabel ?? "Cancelar"}
                        </AlertDialog.Cancel>
                        <AlertDialog.Action
                            onClick={() => close(true)}
                            disabled={!!options?.requireText && typed.trim() !== options.requireText}
                            className={cn(
                                "h-11 px-5 text-[10px] uppercase tracking-widest font-bold text-white focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-40 disabled:cursor-not-allowed",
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
