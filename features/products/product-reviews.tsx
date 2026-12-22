"use client"

import { useEffect, useState } from "react"
import { Check } from "lucide-react"
import { StarRating } from "./star-rating"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import type { Review } from "@/lib/types"

const dateFormat = new Intl.DateTimeFormat("es-PE", { dateStyle: "long", timeZone: "America/Lima" })

export function ProductReviews({ productId }: { productId: string }) {
  const [reviews, setReviews] = useState<Review[] | null>(null)
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    async function load() {
      try {
        const response = await fetch(`/api/reviews?productId=${encodeURIComponent(productId)}`, { signal: controller.signal })
        if (!response.ok) throw new Error()
        const data = await response.json()
        if (!Array.isArray(data.reviews)) throw new Error()
        if (!controller.signal.aborted) setReviews(data.reviews)
      } catch {
        if (!controller.signal.aborted) setFailed(true)
      }
    }
    load()
    return () => controller.abort()
  }, [productId, attempt])

  if (failed) {
    return (
      <div className="text-center">
        <p role="alert">No pudimos cargar las reseñas.</p>
        <button type="button" className="min-h-11 underline underline-offset-4"
          onClick={() => { setFailed(false); setAttempt(n => n + 1) }}>Volver a intentar</button>
      </div>
    )
  }
  if (!reviews) {
    return <p role="status" className="grid min-h-14 place-items-center text-black/70">Cargando reseñas…</p>
  }
  if (!reviews.length) {
    return (
      <div className="text-center">
        <StarRating rating={0} size="lg" className="gap-1 text-black/60" />
        <p className="mt-2 text-balance">Esta pieza aún no tiene reseñas.</p>
      </div>
    )
  }

  // The endpoint returns all approved reviews. Use the same entries for the stars and the count.
  const average = reviews.reduce((sum, review) => sum + Number(review.rating), 0) / reviews.length
  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 md:mb-8">
        <StarRating rating={average} size="lg" showValue />
        <span className="border-l border-black/25 pl-3">{reviews.length} {reviews.length === 1 ? "reseña" : "reseñas"}</span>
      </div>
      <ul className="divide-y divide-black/15 border-y border-black/15">
        {reviews.map(review => (
          <li key={review.id} className="grid gap-4 py-6 wrap-anywhere md:grid-cols-[30%_1fr] md:gap-8 md:py-8">
            <div className="flex items-start gap-3">
              <Avatar className="size-10 shrink-0">
                <AvatarImage src={review.user?.avatar_url} alt="" />
                <AvatarFallback aria-hidden className="bg-(--surface-warm) font-serif text-lg">
                  {review.user?.full_name?.trim().charAt(0) || "N"}
                </AvatarFallback>
              </Avatar>
              <div>
                <p className="font-semibold">{review.user?.full_name || "Cliente de Nezus"}</p>
                {review.verified_purchase && (
                  <p className="mt-1 flex items-center gap-1 text-xs text-black/70">
                    <Check className="size-3.5" strokeWidth={1.5} aria-hidden />Compra verificada
                  </p>
                )}
              </div>
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <StarRating rating={review.rating} />
                <time dateTime={review.created_at} className="text-xs text-black/70">{dateFormat.format(new Date(review.created_at))}</time>
              </div>
              {review.title && <h3 className="mt-4 font-sans text-sm font-semibold tracking-[0.025rem]">{review.title}</h3>}
              {review.comment && <p className="mt-2 whitespace-pre-line leading-relaxed">{review.comment}</p>}
              {review.helpful_count > 0 && (
                <p className="mt-4 text-xs text-black/70">
                  {review.helpful_count === 1 ? "A una persona le resultó útil" : `A ${review.helpful_count} personas les resultó útil`}
                </p>
              )}
            </div>
          </li>
        ))}
      </ul>
    </>
  )
}
