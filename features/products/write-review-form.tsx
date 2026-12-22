"use client"

import Link from "next/link"
import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Textarea } from "@/components/ui/textarea"
import { Input } from "@/components/ui/input"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { StarRating } from "./star-rating"
import { useAuth } from "@/lib/auth-context"

const reviewSchema = z.object({
  rating: z.number().int().min(1, "Elige una valoración de 1 a 5 estrellas.").max(5),
  title: z.string().trim().max(200, "El título admite hasta 200 caracteres."),
  comment: z.string().trim().min(10, "Escribe al menos 10 caracteres."),
})

type ReviewFormData = z.infer<typeof reviewSchema>
interface WriteReviewFormProps {
  productId: string
  productSlug: string
}

const action = "inline-flex min-h-12 w-full items-center justify-center rounded-none border border-black bg-black px-6 py-3 text-center text-sm font-semibold tracking-[0.025rem] text-white transition-colors hover:bg-white hover:text-black disabled:opacity-60 sm:w-auto sm:min-w-72"
const control = "rounded-none border-black/40 bg-white shadow-none focus-visible:border-black focus-visible:ring-1 focus-visible:ring-black"

export function WriteReviewForm({ productId, productSlug }: WriteReviewFormProps) {
  const { user, loading } = useAuth()
  const [submitted, setSubmitted] = useState(false)
  const form = useForm<ReviewFormData>({
    resolver: zodResolver(reviewSchema),
    defaultValues: { rating: 0, title: "", comment: "" },
  })
  const { errors, isSubmitting } = form.formState

  async function submit(data: ReviewFormData) {
    try {
      const response = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ product_id: productId, ...data }),
      })
      if (response.ok) {
        setSubmitted(true)
        return
      }
      const body = await response.json()
      const message = response.status === 401 ? "Vuelve a iniciar sesión para enviar tu reseña."
        : response.status === 429 ? "Espera un minuto antes de volver a intentarlo."
        : body.error === "You have already reviewed this product" ? "Ya enviaste una reseña de esta pieza."
        : "No pudimos enviar tu reseña. Inténtalo de nuevo."
      form.setError("root", { message })
    } catch {
      form.setError("root", { message: "No pudimos enviar tu reseña. Comprueba tu conexión e inténtalo de nuevo." })
    }
  }

  if (loading) return <div aria-hidden className="mt-6 h-12" />

  if (!user) {
    const back = encodeURIComponent(`/producto/${productSlug}#resenas`)
    return (
      <div className="mt-6 text-center">
        <Link href={`/login?redirect=${back}`} className={action}>Inicia sesión para opinar</Link>
      </div>
    )
  }

  if (submitted) {
    return <p role="status" className="mt-6 text-center">Gracias por compartir tu experiencia. Tu reseña se publicará una vez aprobada.</p>
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(submit)} className="mx-auto mt-8 max-w-xl space-y-5">
        <h3 className="text-center font-serif text-[21px] font-medium leading-[1.2]">Escribe una reseña</h3>
        <FormField control={form.control} name="rating" render={({ field }) => (
          <FormItem className="text-center">
            <FormControl>
              <fieldset className="min-w-0">
                <legend className="mx-auto mb-1 font-semibold">Tu valoración</legend>
                <StarRating interactive rating={field.value} onRatingChange={field.onChange} inputRef={field.ref} />
              </fieldset>
            </FormControl>
            <FormMessage role="alert" />
          </FormItem>
        )} />
        <FormField control={form.control} name="title" render={({ field }) => (
          <FormItem>
            <FormLabel className="font-semibold">Título (opcional)</FormLabel>
            <FormControl><Input {...field} maxLength={200} className={`h-12 ${control}`} /></FormControl>
            <FormMessage role="alert" />
          </FormItem>
        )} />
        <FormField control={form.control} name="comment" render={({ field }) => (
          <FormItem>
            <FormLabel className="font-semibold">Tu experiencia</FormLabel>
            <FormControl>
              <Textarea {...field} placeholder="¿Qué te pareció la pieza?" className={`min-h-32 resize-y py-3 ${control}`} />
            </FormControl>
            <FormMessage role="alert" />
          </FormItem>
        )} />
        {errors.root && <p role="alert" className="text-destructive">{errors.root.message}</p>}
        <div className="text-center">
          <button type="submit" disabled={isSubmitting} className={action}>
            {isSubmitting ? "Enviando…" : "Enviar reseña"}
          </button>
        </div>
      </form>
    </Form>
  )
}
