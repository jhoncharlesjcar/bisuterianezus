"use client"

import { useEffect, useRef, useState } from "react"
import * as Dialog from "@radix-ui/react-dialog"
import Image from "next/image"
import Link from "next/link"
import { Loader2, Search, X } from "lucide-react"
import { useRouter } from "next/navigation"
import { formatPrice } from "@/lib/utils"

interface SearchOverlayProps {
  isOpen: boolean
  onClose: () => void
}

type ResultProduct = {
  id: string
  name: string
  slug: string
  price: number
  image_url?: string | null
}

type Preview = { term: string; products: ResultProduct[]; failed?: boolean }

const SUGGESTIONS = ["Aretes", "Collar", "Pulsera"]
const MIN_CHARS = 2

export function SearchOverlay({ isOpen, onClose }: SearchOverlayProps) {
  const trigger = useRef<HTMLElement | null>(null)

  return (
    <Dialog.Root open={isOpen} onOpenChange={open => { if (!open) onClose() }}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[99] bg-black/40 store-overlay" />
        <Dialog.Content
          aria-describedby={undefined}
          onOpenAutoFocus={() => {
            trigger.current = document.activeElement as HTMLElement | null
          }}
          onCloseAutoFocus={event => {
            event.preventDefault()
            trigger.current?.focus({ preventScroll: true })
          }}
          className="fixed inset-x-0 top-0 z-[100] h-dvh overflow-y-auto overscroll-contain bg-white font-sans tracking-[0.025rem] text-black store-search"
        >
          <Dialog.Title className="sr-only">Buscar en la tienda</Dialog.Title>
          <SearchForm close={onClose} />
          <Dialog.Close aria-label="Cerrar búsqueda" className="absolute right-[9px] top-[9px] grid size-11 place-items-center hover:opacity-60 lg:right-7 lg:top-[18px]">
            <X size={30} strokeWidth={1} aria-hidden />
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

function SearchForm({ close }: { close: () => void }) {
  const router = useRouter()
  const inputRef = useRef<HTMLInputElement>(null)
  const [query, setQuery] = useState("")
  const [preview, setPreview] = useState<Preview | null>(null)
  const term = query.trim()
  const searching = term.length >= MIN_CHARS
  const requestTerm = searching ? term : ""
  const current = preview?.term === requestTerm ? preview : null

  // The empty query previews the latest four in-stock pieces in the same grid.
  useEffect(() => {
    const controller = new AbortController()
    const timer = setTimeout(async () => {
      try {
        const params = new URLSearchParams({ q: requestTerm, perPage: "4", inStock: "true" })
        const res = await fetch(`/api/search?${params}`, { signal: controller.signal })
        if (!res.ok) throw new Error("Search unavailable")
        const data = await res.json()
        if (!controller.signal.aborted) setPreview({ term: requestTerm, products: data.products ?? [] })
      } catch {
        if (!controller.signal.aborted) setPreview({ term: requestTerm, products: [], failed: true })
      }
    }, requestTerm ? 250 : 0)
    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [requestTerm])

  function showResults(value: string) {
    router.push(value ? `/buscar?q=${encodeURIComponent(value)}` : "/tienda")
    close()
  }

  const suggestions = searching
    ? SUGGESTIONS.filter(label => label.toLocaleLowerCase("es").includes(term.toLocaleLowerCase("es")))
    : SUGGESTIONS

  const matching = searching && suggestions.length > 0
  const suggestionLinks = (suggestions.length ? suggestions : SUGGESTIONS).map(label => (
    <button key={label} type="button" onClick={() => showResults(label)}
      className="block min-h-11 w-full text-left text-sm underline-offset-4 hover:underline">
      {label}
    </button>
  ))

  return (
    <form
      role="search"
      className="mx-auto flex max-w-[1016px] flex-col px-[21px] pt-[63px] pb-14 lg:pt-7"
      onSubmit={event => {
        event.preventDefault()
        if (term) showResults(term)
      }}
    >
      <div className="flex min-h-11 items-center gap-3 border-b border-black/35 focus-within:border-black focus-within:shadow-[0_1px_0_black]">
        <label htmlFor="site-search" className="sr-only">Buscar productos</label>
        <Search size={22} strokeWidth={1.25} className="shrink-0 text-black/60" aria-hidden />
        <input
          id="site-search" ref={inputRef} type="search" enterKeyHint="search" autoComplete="off"
          placeholder="Buscar" value={query} maxLength={80}
          onChange={event => setQuery(event.target.value)}
          className="min-w-0 flex-1 appearance-none rounded-none bg-transparent font-serif text-[21px] leading-[1.2] tracking-normal text-black placeholder:text-black/50 focus-visible:outline-none! lg:text-[27px] lg:font-medium [&::-webkit-search-cancel-button]:hidden"
        />
        {!current && <Loader2 size={16} className="shrink-0 motion-safe:animate-spin" aria-hidden />}
        {query && (
          <button type="button" onClick={() => { setQuery(""); inputRef.current?.focus() }}
            className="min-h-11 text-[13px] underline underline-offset-[5px] hover:opacity-70">
            Restablecer
          </button>
        )}
      </div>

      {matching && <div className="border-b border-black/10 px-[21px] py-2">{suggestionLinks}</div>}

      <div className="pt-[21px] lg:pt-[34px]" aria-live="polite" aria-busy={!current}>
        {!current ? (
          <p role="status" className="text-sm">Buscando…</p>
        ) : current.failed ? (
          <p role="alert" className="text-sm">No pudimos cargar las piezas. Vuelve a intentarlo en unos instantes.</p>
        ) : current.products.length ? (
          <>
            <h3 className="mb-3 font-sans text-base font-semibold leading-[1.4] tracking-[0.025rem] wrap-anywhere">
              {searching ? `Los mejores resultados para “${term}”` : "Encuentra tu próximo favorito"}
            </h3>
            <ul className="grid grid-cols-2 gap-[3px] md:grid-cols-4">
              {current.products.map(product => (
                <li key={product.id} className="min-w-0 border border-black/[0.08]">
                  <Link href={`/producto/${product.slug}`} onClick={close} className="group block h-full">
                    <div className="relative aspect-square overflow-hidden bg-[#fafafa] md:aspect-[4/3]">
                      <Image src={product.image_url || "/placeholder.svg"} alt="" fill
                        sizes="(max-width: 767px) 50vw, 244px"
                        className="object-cover store-category-image" />
                    </div>
                    <div className="px-[13px] py-3 text-xs leading-[1.4] md:px-4 md:py-4 md:text-sm">
                      <p className="line-clamp-2 wrap-anywhere group-hover:underline underline-offset-4">{product.name}</p>
                      <p className="mt-1 text-[12px] text-black/75">{formatPrice(Number(product.price))}</p>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
            <button type="button" onClick={() => showResults(requestTerm)}
              className="mx-auto mt-[21px] block min-h-11 w-40 border border-black bg-black px-4 text-[13px] font-semibold text-white transition-colors hover:bg-white hover:text-black">
              Ver todo
            </button>
          </>
        ) : (
          <p className="text-base wrap-anywhere">{searching ? `No encontramos piezas para “${term}”. Prueba con otra palabra.` : "No hay piezas disponibles en este momento."}</p>
        )}
      </div>
      {!matching && (!searching || current?.products.length === 0) && (
        <div className="mt-[34px] max-w-[460px]">
          <h3 className="border-b border-black/10 pb-2 font-sans text-base font-semibold tracking-[0.025rem]">Sugerencias</h3>
          {suggestionLinks}
        </div>
      )}
    </form>
  )
}
