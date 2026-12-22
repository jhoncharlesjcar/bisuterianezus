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

const loginSchema = z.object({
  email: z.string().trim().email("Introduce un correo electrónico válido."),
  password: z.string().min(6, "La contraseña debe tener al menos 6 caracteres"),
})

type LoginForm = z.infer<typeof loginSchema>

export default function LoginPage() {
  const { signIn } = useAuth()
  const router = useRouter()
  const { toast } = useToast()

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
  })

  const onSubmit = async (data: LoginForm) => {
    try {
      const { error } = await signIn(data.email, data.password)
      if (error) {
        const code = "code" in error ? error.code : undefined
        const message = code === "invalid_credentials"
          ? "El correo o la contraseña son incorrectos."
          : code === "email_not_confirmed"
            ? "Confirma tu correo electrónico antes de iniciar sesión."
            : "No se pudo iniciar sesión. Inténtalo de nuevo en unos minutos."
        setError("root", { message })
        return
      }
    } catch {
      setError("root", { message: "Comprueba tu conexión e inténtalo de nuevo." })
      return
    }

    toast({
      title: "¡Bienvenido!",
      description: "Has iniciado sesión correctamente",
    })
    // Vuelve a la ruta protegida que pidió el login (solo rutas internas, evita open redirects)
    const redirect = new URLSearchParams(window.location.search).get("redirect")
    router.push(redirect && redirect.startsWith("/") && !redirect.startsWith("//") ? redirect : "/")
  }

  return (
    <AccessPanel
      title="Iniciar sesión"
      description="Accede a tu cuenta Nezus con tu correo y contraseña."
    >
      <form noValidate onSubmit={handleSubmit(onSubmit)} className="space-y-[15px]">
        <AccountField id="email" label="Correo electrónico" type="email" autoComplete="username" required
          error={errors.email?.message} {...register("email")} />
        <AccountField id="password" label="Contraseña" type="password" autoComplete="current-password" required
          error={errors.password?.message} {...register("password")} />
        <AccountError message={errors.root?.message} />
        <Button type="submit" className={accountButton} disabled={isSubmitting}>
          {isSubmitting && <Loader2 className="size-4 animate-spin" aria-hidden />}
          Iniciar sesión
        </Button>
      </form>
      <p className="mt-5 text-center text-sm">
        ¿No tienes cuenta?{" "}
        <Link href="/registro" className="inline-block font-medium underline underline-offset-4 hover:opacity-70 focus-visible:outline-2">
          Regístrate aquí
        </Link>
      </p>
    </AccessPanel>
  )
}
