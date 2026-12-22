"use client"

import { Suspense, useEffect, useState } from "react"
import { useSearchParams } from "next/navigation"
import { Pencil } from "lucide-react"
import { Header } from "@/components/layout/header"
import { SearchBar } from "@/features/products/search-bar"
import { SearchFilters } from "@/features/products/search-filters"
import { ProductGrid, catalogAction } from "@/features/products/product-grid"
import { groupProductCards } from "@/lib/product-presentation"
import { useSearch } from "@/lib/search-context"

function SearchResultsContent() {
  const term = useSearchParams().get("q")?.trim() ?? ""
  const { query, results, total, page, isSearching, loadError, search } = useSearch()
  const [editing, setEditing] = useState(false)
  const pending = query !== term || (isSearching && !page)
  const failed = loadError && !page && !pending
  const empty = !pending && !failed && !total
  const count = `${total} ${total === 1 ? "resultado" : "resultados"}`
  const showInput = editing || !term || empty || failed

  useEffect(() => {
    void search(term)
  }, [term, search])

  return (
    <>
      <div className="px-[15px] pt-[17px] pb-[12px] text-center lg:px-20 lg:pt-[62px] lg:text-left">
        <h1 className="campaign-title leading-[1.4] lg:leading-[1.2] wrap-anywhere">
          {!term ? "Resultados de búsqueda" : (
            <>
              {pending || failed ? "Búsqueda" : empty ? "No se encontraron resultados" : count} para{" "}
              <span className="block lg:inline">«{term}»</span>
            </>
          )}
        </h1>
        {term && empty && <p className="mt-3 text-sm text-pretty">Prueba con otras palabras o ajusta los filtros.</p>}
        {failed && <p role="alert" className="mt-4 text-sm">No pudimos cargar los resultados.</p>}
        {showInput && (
          <div className="mt-6">
            <SearchBar key={term} initialQuery={term} editing={editing} onClose={() => setEditing(false)} />
          </div>
        )}
      </div>

      {term ? (
        <>
          <div className="mb-1 flex min-h-[60px] flex-wrap items-center justify-between gap-1 bg-white px-2 py-1 min-[375px]:px-4 md:px-7 lg:mb-0 lg:min-h-[66px] lg:bg-transparent">
            <div role="status" className="text-xs tabular-nums min-[375px]:text-[13px]">
              {pending ? "Buscando…" : failed ? "Error de búsqueda" : empty ? count : (
                <button type="button" className="inline-flex min-h-11 items-center gap-1 tracking-[0.025rem] hover:opacity-60 focus-visible:outline-2 min-[375px]:gap-3"
                  aria-label={`${editing ? "Cerrar búsqueda" : "Editar búsqueda"}, ${count}`} aria-expanded={editing}
                  onClick={() => setEditing(!editing)}>
                  {count}
                  <Pencil className="size-4" strokeWidth={1.4} aria-hidden />
                </button>
              )}
            </div>
            <SearchFilters />
          </div>

          {pending ? (
            <div className="grid grid-cols-2 gap-1 md:grid-cols-3 lg:grid-cols-4 lg:gap-[5px]" aria-hidden>
              {[0, 1, 2, 3].map(key => <div key={key} className="aspect-[3/4] bg-white/70 motion-safe:animate-pulse" />)}
            </div>
          ) : (
            <>
              {results.length > 0 && <ProductGrid groups={groupProductCards(results)} />}
              {(loadError || results.length < total) && (
                <div className="mt-10 text-center">
                  {page > 0 && loadError && <p role="alert" className="mb-4 text-sm">No pudimos cargar más piezas.</p>}
                  <button disabled={isSearching} className={catalogAction} onClick={() => search(term, page + 1)}>
                    {isSearching ? "Cargando…" : loadError ? "Volver a intentar" : "Ver más piezas"}
                  </button>
                </div>
              )}
            </>
          )}
        </>
      ) : (
        <div className="px-4 py-20 text-center">
          <h2 className="campaign-title">Comienza tu búsqueda</h2>
          <p className="campaign-copy mt-3">Busca una pieza por nombre o referencia.</p>
        </div>
      )}
    </>
  )
}

export default function SearchPage() {
  return (
    <div className="min-h-screen bg-(--surface-warm) text-black tracking-[0.025rem]">
      <Header variant="solid" />
      <main className="mx-auto max-w-[1920px] pt-[var(--store-header,56px)] pb-16 lg:pt-[var(--store-header,100px)]">
        <Suspense fallback={<p role="status" className="py-16 text-center">Buscando…</p>}>
          <SearchResultsContent />
        </Suspense>
      </main>
    </div>
  )
}
