'use client'

// Single toast system for the whole app: sonner (its <Toaster /> is mounted in app/layout.tsx).
// This hook keeps the `toast({ title, description, variant })` call shape used by storefront components.
import { toast as sonnerToast } from 'sonner'

interface ToastOptions {
  title?: string
  description?: string
  variant?: 'default' | 'destructive'
  duration?: number
}

function toast({ title, description, variant, duration }: ToastOptions) {
  const message = title ?? description ?? ''
  const options = {
    description: title ? description : undefined,
    duration,
  }
  return variant === 'destructive'
    ? sonnerToast.error(message, options)
    : sonnerToast.success(message, options)
}

function useToast() {
  return { toast, dismiss: sonnerToast.dismiss }
}

export { useToast, toast }
