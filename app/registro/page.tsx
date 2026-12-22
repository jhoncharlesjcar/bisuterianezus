"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { useAuth } from "@/lib/auth-context"
import { Button } from "@/components/ui/button"
import { AccessPanel, AccountError, AccountField, accountButton } from "@/components/account/account-ui"
import { useToast } from "@/hooks/use-toast"
import { Loader2 } from "lucide-react"

const registerSchema = z.object({
  fullName: z.string().trim().min(2, "El nombre debe tener al menos 2 caracteres"),
  email: z.string().trim().email("Introduce un correo electrónico válido."),
  password: z.string().min(6, "La contraseña debe tener al menos 6 caracteres"),
  confirmPassword: z.string().min(1, "Confirma tu contraseña."),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Las contraseñas no coinciden",
  path: ["confirmPassword"],
})

type RegisterForm = z.infer<typeof registerSchema>

export default function RegisterPage() {
  const { signUp } = useAuth()
  const router = useRouter()
  const { toast } = useToast()

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
  })

  const onSubmit = async (data: RegisterForm) => {
    try {
      const { error } = await signUp(data.email, data.password, data.fullName)
      if (error) {
        const code = "code" in error ? error.code : undefined
        const message = code === "weak_password"
          ? "Elige una contraseña más segura e inténtalo de nuevo."
          : "No se pudo crear tu cuenta. Revisa tus datos e inténtalo de nuevo."
        setError("root", { message })
        return
      }
    } catch {
      setError("root", { message: "Comprueba tu conexión e inténtalo de nuevo." })
      return
    }

    toast({
      title: "¡Cuenta creada!",
      description: "Por favor revisa tu correo para verificar tu cuenta",
    })
    router.push("/login")
  }

  return (
    <AccessPanel
      title="Crear una cuenta"
      description="Guarda tus piezas favoritas y consulta tus pedidos en Nezus."
    >
      <form noValidate onSubmit={handleSubmit(onSubmit)} className="space-y-[15px]">
        <AccountField id="fullName" label="Nombre completo" autoComplete="name" required
          error={errors.fullName?.message} {...register("fullName")} />
        <AccountField id="email" label="Correo electrónico" type="email" autoComplete="email" required
          error={errors.email?.message} {...register("email")} />
        <AccountField id="password" label="Contraseña" type="password" autoComplete="new-password" required
          error={errors.password?.message} {...register("password")} />
        <AccountField id="confirmPassword" label="Confirmar contraseña" type="password" autoComplete="new-password" required
          error={errors.confirmPassword?.message} {...register("confirmPassword")} />
        <AccountError message={errors.root?.message} />
        <Button type="submit" className={accountButton} disabled={isSubmitting}>
          {isSubmitting && <Loader2 className="size-4 animate-spin" aria-hidden />}
          Crear cuenta
        </Button>
      </form>
      <p className="mt-5 text-center text-sm">
        ¿Ya tienes cuenta?{" "}
        <Link href="/login" className="inline-block font-medium underline underline-offset-4 hover:opacity-70 focus-visible:outline-2">
          Inicia sesión
        </Link>
      </p>
    </AccessPanel>
  )
}
