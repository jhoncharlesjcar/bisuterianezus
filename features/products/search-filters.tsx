"use client"

import { useEffect, useState, type ReactNode } from "react"
import { ArrowDownUp, Check, ChevronDown, Settings2 } from "lucide-react"
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { Slider } from "@/components/ui/slider"
import { useSearch } from "@/lib/search-context"
import type { ShopCategory } from "@/lib/catalog"

const trigger = "inline-flex h-12 items-center justify-center gap-1 rounded-full border border-black/10 bg-white px-2 text-[13px] font-normal tracking-[0.025rem] transition-colors hover:border-black focus-visible:outline-2 min-[375px]:px-4 md:min-w-[116px] md:gap-2 md:px-5 md:text-sm"
const panel = "w-full gap-0 border-0 bg-white px-[13px] pt-8 text-black tracking-[0.025rem] sm:max-w-[416px] sm:px-7 [&>button:last-child]:top-8 [&>button:last-child]:right-2 [&>button:last-child]:grid [&>button:last-child]:size-11 [&>button:last-child]:place-items-center"
const sortOptions = [
  ["newest", "Más recientes"],
  ["price_asc", "Precio de menor a mayor"],
  ["price_desc", "Precio de mayor a menor"],
  ["name_asc", "Nombre de A a Z"],
  ["name_desc", "Nombre de Z a A"],
  ["rating_desc", "Mejor calificados"],
] as const

function FilterGroup({ label, children }: { label: string; children: ReactNode }) {
  return (
    <details className="group border-b border-black/10">
      <summary className="flex min-h-[70px] cursor-pointer list-none items-center justify-between gap-3 text-sm focus-visible:-outline-offset-2 [&::-webkit-details-marker]:hidden">
        {label}
        <ChevronDown className="size-5 transition-transform group-open:rotate-180" strokeWidth={1.25} aria-hidden />
      </summary>
      <div className="pb-5 text-sm">{children}</div>
    </details>
  )
}

function FilterForm() {
  const { filters, setFilters } = useSearch()
  const [draft, setDraft] = useState(filters)
  const [categories, setCategories] = useState<ShopCategory[] | null>(null)
  const priceLimit = 200
  const range = [draft.minPrice ?? 0, draft.maxPrice ?? priceLimit]

  useEffect(() => {
    const controller = new AbortController()
    fetch("/api/categories", { signal: controller.signal })
      .then(response => response.json())
      .then(data => setCategories(data.categories ?? []))
      .catch(() => { if (!controller.signal.aborted) setCategories([]) })
    return () => controller.abort()
  }, [])

  function toggle(id: string, enabled: boolean) {
    const selected = draft.categories ?? []
    setDraft({ ...draft, categories: enabled ? [...selected, id] : selected.filter(key => key !== id) })
  }

  return (
    <>
      <div className="min-h-0 flex-1 overflow-y-auto">
        <FilterGroup label={`Categorías${draft.categories?.length ? ` (${draft.categories.length})` : ""}`}>
          {categories === null && <p role="status">Cargando categorías…</p>}
          {categories?.length === 0 && <p>No se pudieron cargar las categorías.</p>}
          {categories?.map(category => (
            <label key={category.id} className="flex min-h-11 cursor-pointer items-center gap-3">
              <input type="checkbox" className="size-4 accent-black" checked={draft.categories?.includes(category.id) ?? false}
                onChange={event => toggle(category.id, event.target.checked)} />
              {category.name}
            </label>
          ))}
        </FilterGroup>
        <FilterGroup label="Rango de precio">
          <div className="flex justify-between tabular-nums">
            <span>S/ {range[0]}</span>
            <span>S/ {range[1]}{draft.maxPrice == null && " o más"}</span>
          </div>
          <div className="px-2 py-4">
            <Slider min={0} max={priceLimit} step={5} value={range} aria-label="Precio en soles"
              onValueChange={([min, max]) => setDraft({ ...draft, minPrice: min || undefined, maxPrice: max === priceLimit ? undefined : max })} />
          </div>
        </FilterGroup>
        <label className="flex min-h-[70px] cursor-pointer items-center gap-3 border-b border-black/10 text-sm">
          <input type="checkbox" className="size-4 accent-black" checked={draft.inStock ?? false}
            onChange={event => setDraft({ ...draft, inStock: event.target.checked || undefined })} />
          Solo productos en stock
        </label>
      </div>
      <div className="grid grid-cols-2 gap-3 border-t border-black/10 pt-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] text-sm font-semibold">
        <button className="min-h-12 border border-black px-2 hover:bg-[#f2efe9]" onClick={() => setDraft({ sortBy: filters.sortBy })}>Restablecer</button>
        <SheetClose className="min-h-12 border border-black bg-black px-2 text-white hover:bg-white hover:text-black" onClick={() => setFilters(draft)}>
          Aplicar filtros
        </SheetClose>
      </div>
    </>
  )
}

function Drawer({ title, children }: { title: "Filtros" | "Ordenar"; children: ReactNode }) {
  const filtering = title === "Filtros"
  const Icon = filtering ? Settings2 : ArrowDownUp
  const { filters } = useSearch()
  const active = filtering
    ? filters.categories?.length || filters.minPrice != null || filters.maxPrice != null || filters.inStock
    : filters.sortBy && filters.sortBy !== "newest"
  return (
    <Sheet>
      <SheetTrigger className={`${trigger} data-[active=true]:border-black`} data-active={!!active}>
        <Icon className="size-4 md:size-[18px]" strokeWidth={1.4} aria-hidden />
        {title}
        {active && <span className="sr-only">Activo</span>}
      </SheetTrigger>
      <SheetContent side={filtering ? "left" : "right"} className={panel} closeLabel="Cerrar">
        <SheetHeader className="border-b border-black/15 px-0 pt-3 pb-5">
          <SheetTitle className="font-sans text-base font-normal tracking-[0.025rem]">{title}</SheetTitle>
          <SheetDescription className="sr-only">{filtering ? "Elige los filtros de búsqueda" : "Elige el orden de los resultados"}</SheetDescription>
        </SheetHeader>
        {children}
      </SheetContent>
    </Sheet>
  )
}

export function SearchFilters() {
  const { filters, setFilters } = useSearch()
  return (
    <div className="flex gap-1 md:gap-2">
      <Drawer title="Filtros"><FilterForm /></Drawer>
      <Drawer title="Ordenar">
        <div className="overflow-y-auto">
          {sortOptions.map(([value, label]) => {
            const selected = (filters.sortBy ?? "newest") === value
            return (
              <SheetClose key={value} aria-pressed={selected} onClick={() => setFilters({ ...filters, sortBy: value })}
                className="flex min-h-16 w-full items-center justify-between border-b border-black/10 text-left text-sm hover:underline focus-visible:-outline-offset-2">
                {label}
                {selected && <Check className="size-5" strokeWidth={1.3} aria-hidden />}
              </SheetClose>
            )
          })}
        </div>
      </Drawer>
    </div>
  )
}
