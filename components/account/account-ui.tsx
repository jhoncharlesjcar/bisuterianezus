"use client"

import { useState, type ComponentProps, type ReactNode } from "react"
import { Eye, EyeOff } from "lucide-react"
import { motion, useReducedMotion } from "framer-motion"
import { Header } from "@/components/layout/header"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

export const accountButton = "min-h-12 h-auto w-full rounded-none border border-black bg-black px-4 py-3 text-sm font-semibold tracking-[0.025rem] text-white whitespace-normal hover:bg-white hover:text-black transition-colors duration-300"

export function AccountLayout({ children }: { children: ReactNode }) {
  const reduceMotion = useReducedMotion()
  return (
    <div className="bg-[#f2efe9] text-black tracking-[0.025rem]">
      <Header variant="solid" />
      <main className="mx-auto max-w-[1920px] px-3 pt-[calc(var(--store-header,56px)+34px)] pb-10 lg:px-[34px] lg:pt-[calc(var(--store-header,100px)+55px)] lg:pb-16">
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: "easeInOut" }}
          className="bg-white px-[14px] py-[34px] sm:px-8 lg:py-[55px]"
        >
          {children}
        </motion.div>
      </main>
    </div>
  )
}

export function AccessPanel({ title, description, children }: {
  title: string
  description: string
  children: ReactNode
}) {
  return (
    <AccountLayout>
      <div className="mx-auto max-w-[540px]">
        <h1 className="font-serif font-medium text-[21px] lg:text-[30px] tracking-normal leading-[1.2] text-center text-balance">{title}</h1>
        <p className="mt-8 mb-3.5 text-center text-sm leading-[1.4] text-pretty">{description}</p>
        {children}
      </div>
    </AccountLayout>
  )
}

export function AccountError({ message }: { message?: string }) {
  if (!message) return null
  return <p role="alert" className="text-center text-sm leading-snug text-danger text-pretty">{message}</p>
}

type AccountFieldProps = ComponentProps<"input"> & { id: string; label: string; error?: string }

export function AccountField({ id, label, error, type = "text", className, ...input }: AccountFieldProps) {
  const [revealed, setRevealed] = useState(false)
  const password = type === "password"
  return (
    <div className="min-w-0">
      <div className="relative">
        <Input
          {...input}
          id={id}
          type={password && revealed ? "text" : type}
          placeholder=" "
          aria-invalid={!!error}
          aria-describedby={error ? id + "-error" : undefined}
          className={cn(
            "peer h-12 rounded-none border-black/25 text-base md:text-sm pt-4 pb-0 shadow-none focus-visible:border-black focus-visible:ring-1 focus-visible:ring-black/25 read-only:bg-[#f7f7f7] read-only:text-black/75",
            password && "pr-12", error && "border-danger", className,
          )}
        />
        <label
          htmlFor={id}
          className="absolute left-3 top-1 cursor-text text-xs text-black/70 transition-all duration-150 peer-placeholder-shown:top-3.5 peer-placeholder-shown:text-sm peer-focus:top-1 peer-focus:text-xs peer-focus:text-black motion-reduce:transition-none"
        >
          {label}{input.required && <span aria-hidden="true"> *</span>}
        </label>
        {password && (
          <button
            type="button"
            aria-label={(revealed ? "Ocultar" : "Mostrar") + (id === "confirmPassword" ? " confirmación de contraseña" : " contraseña")}
            aria-controls={id}
            className="absolute inset-y-0 right-0 grid w-12 place-items-center text-black/75 hover:text-black focus-visible:outline-2 focus-visible:-outline-offset-2"
            onClick={() => setRevealed(value => !value)}
          >
            {revealed ? <EyeOff size={19} strokeWidth={1.4} /> : <Eye size={19} strokeWidth={1.4} />}
          </button>
        )}
      </div>
      {error && <p id={id + "-error"} role="alert" className="mt-1.5 text-[13px] leading-snug text-danger">{error}</p>}
    </div>
  )
}
