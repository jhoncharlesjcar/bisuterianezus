"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import * as Slider from "@radix-ui/react-slider"
import { ArrowDownUp, Check, ChevronDown, Search, SlidersHorizontal } from "lucide-react"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { SORT_OPTIONS, shopHref, type ShopCategory, type ShopFilters } from "@/lib/catalog"
import { cn } from "@/lib/utils"

interface ShopControlsProps {
  filters: ShopFilters
  categories: ShopCategory[]
  total: number | null
  maxPrice: number
  resetHref: string
  navigate: (patch: Partial<ShopFilters>) => void
}

const trigger = "inline-flex h-12 items-center justify-center gap-1 rounded-full border border-[#e4e2d8] bg-white px-2 text-[13px] tracking-[0.025rem] transition-colors hover:border-black focus-visible:rounded-full! min-[360px]:gap-2 min-[360px]:px-3 min-[390px]:px-5 md:min-w-[118px] md:gap-3"
const panel = "h-dvh w-full gap-0 border-0 bg-white font-sans tracking-[0.025rem] text-black shadow-none motion-reduce:animate-none sm:max-w-[603px] [&>button]:grid [&>button]:size-11 [&>button]:place-items-center [&>button]:opacity-100 [&>button>svg]:size-6 [&>button>svg]:stroke-1"
const action = "min-h-12 border border-black px-1 py-1 text-center text-[13px] font-semibold leading-tight transition-colors sm:text-sm"

export function ShopControls(props: ShopControlsProps) {
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [sortOpen, setSortOpen] = useState(false)

  return (
    <div className="flex items-center gap-1 md:gap-2">
      <Sheet open={filtersOpen} onOpenChange={setFiltersOpen}>
        <SheetTrigger asChild>
          <button type="button" className={trigger}>
            <SlidersHorizontal size={16} strokeWidth={1.15} aria-hidden />
            Filtros
          </button>
        </SheetTrigger>
        <SheetContent closeLabel="Cerrar filtros" aria-describedby={undefined}
          className={cn(panel, "px-[13px] pt-[37px] sm:px-[55px] sm:pt-[54px] [&>button]:right-0 [&>button]:top-[42px] sm:[&>button]:right-10 sm:[&>button]:top-[59px] [@media(max-height:620px)]:pt-0 [@media(max-height:620px)]:[&>button]:top-[5px]")}>
          <SheetHeader className="h-[55px] shrink-0 justify-center border-b border-black/10 p-0 text-left">
            <SheetTitle className="font-sans text-base font-normal tracking-[0.025rem] text-black">Filtros</SheetTitle>
          </SheetHeader>
          <FilterForm {...props} close={() => setFiltersOpen(false)} />
        </SheetContent>
      </Sheet>

      <Sheet open={sortOpen} onOpenChange={setSortOpen}>
        <SheetTrigger asChild>
          <button type="button" className={trigger}>
            <ArrowDownUp size={16} strokeWidth={1.15} aria-hidden />
            Ordenar
          </button>
        </SheetTrigger>
        <SheetContent closeLabel="Cerrar ordenamiento" aria-describedby={undefined}
          className={cn(panel, "sm:px-[45px] sm:pt-10 [&>button]:right-0 [&>button]:top-[5px] sm:[&>button]:right-[30px] sm:[&>button]:top-[47px]")}>
          <SheetHeader className="h-[51px] shrink-0 justify-center border-b border-black/10 px-[13px] py-0 sm:h-[54px] sm:px-0">
            <SheetTitle className="font-sans text-base font-normal tracking-[0.025rem] text-black">Ordenar</SheetTitle>
          </SheetHeader>
          <div className="min-h-0 overflow-y-auto overscroll-contain px-[13px] pb-8 pt-4 sm:px-[10px] sm:pt-0" role="group" aria-label="Ordenar por">
            {SORT_OPTIONS.map(option => {
              const active = props.filters.sort === option.value
              return (
                <button key={option.value} type="button" aria-pressed={active}
                  onClick={() => {
                    if (!active) props.navigate({ sort: option.value })
                    setSortOpen(false)
                  }}
                  className="flex min-h-[30px] w-full items-center justify-between gap-2 text-left text-[13px] font-normal tracking-[0.025rem] text-black/70 hover:text-black focus-visible:-outline-offset-2 aria-pressed:text-black pointer-coarse:min-h-11">
                  {option.label}
                  {active && <Check className="size-[23px] shrink-0" strokeWidth={1.15} aria-hidden />}
                </button>
              )
            })}
          </div>
        </SheetContent>
      </Sheet>
    </div>
  )
}

const summary = "flex min-h-[69px] cursor-pointer list-none items-center justify-between gap-3 text-sm text-black/70 hover:text-black focus-visible:-outline-offset-2 group-open:text-black sm:pr-2 [&::-webkit-details-marker]:hidden"
const arrow = <ChevronDown size={23} strokeWidth={1} aria-hidden className="shrink-0 transition-transform group-open:rotate-180 motion-reduce:transition-none" />

function readSelection(search: string, prices: [string, string], limit: number) {
  const low = Number(prices[0] || 0)
  const high = Number(prices[1] || limit)
  const selection = { search: search.trim(), min: low || null, max: high < limit ? high : null }
  return { low, high, selection, invalid: low > high || high > limit }
}

function FilterForm({ filters, categories, maxPrice, total, resetHref, navigate, close }: ShopControlsProps & { close: () => void }) {
  const [search, setSearch] = useState(filters.search)
  const [editedPrices, setPrices] = useState<[string, string] | null>(null)
  const prices: [string, string] = editedPrices ?? [String(filters.min ?? 0), String(filters.max ?? maxPrice)]
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])

  const { low, high, selection, invalid } = readSelection(search, prices, maxPrice)
  const pending = selection.search !== filters.search || selection.min !== filters.min || selection.max !== filters.max
  const count = pending || total === null ? "Mostrar resultados" : `Mostrar ${total} ${total === 1 ? "referencia" : "referencias"}`

  // Search and price share one update, including edits made before the previous delay ends.
  function edit(text: string, range?: [string, string]) {
    setSearch(text)
    if (range) setPrices(range)
    clearTimeout(timer.current)
    const next = readSelection(text, range ?? prices, maxPrice)
    if (!next.invalid) timer.current = setTimeout(() => navigate(next.selection), 400)
  }

  function finish() {
    clearTimeout(timer.current)
    close()
  }

  function categoryList(title: string, kind: ShopCategory["kind"]) {
    const entries = categories.filter(item => item.kind === kind)
    if (!entries.length && kind === "collection") return null
    const links = kind === "category" ? [{ id: "todos", name: "Todas las piezas", slug: "todos" }, ...entries] : entries
    const selected = links.find(item => filters.category === item.slug || filters.category === item.id)
    const active = selected && selected.slug !== "todos"
    return (
      <details className="group border-b border-black/10" open={!!active}>
        <summary className={summary}>
          {title}
          {active && <span className="ml-auto truncate text-[13px] font-semibold group-open:hidden">{selected.name}</span>}
          {arrow}
        </summary>
        <nav aria-label={title} className="-mt-[9px] pb-[17px]">
          {links.map(item => (
            <Link key={item.id} href={shopHref({ ...filters, ...(invalid ? {} : selection), category: item.slug })}
              prefetch={false} onNavigate={finish} aria-current={item === selected ? "page" : undefined}
              className="flex min-h-[34px] items-center text-[13px] text-black/70 underline-offset-4 hover:text-black hover:underline focus-visible:-outline-offset-2 aria-[current=page]:font-semibold aria-[current=page]:text-black pointer-coarse:min-h-11">
              {item.name}
            </Link>
          ))}
        </nav>
      </details>
    )
  }

  return (
    <form className="flex min-h-0 flex-1 flex-col" onSubmit={event => {
      event.preventDefault()
      if (invalid) return
      if (pending) navigate(selection)
      finish()
    }}>
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        <details className="group border-b border-black/10" open={!!filters.search}>
          <summary className={summary}>Buscar {arrow}</summary>
          <div className="relative mb-6">
            <label htmlFor="shop-search" className="sr-only">Buscar piezas</label>
            <input id="shop-search" type="search" enterKeyHint="search" placeholder="Buscar piezas…"
              value={search} onChange={event => edit(event.target.value)} maxLength={80}
              className="h-12 w-full rounded-none border-b border-black/40 bg-white pl-8 text-base text-black placeholder:text-black/55 focus:border-black" />
            <Search className="pointer-events-none absolute left-0 top-3 size-5" strokeWidth={1.25} aria-hidden />
          </div>
        </details>
        {categoryList("Categorías", "category")}
        {categoryList("Colecciones especiales", "collection")}
        <details className="group" open={filters.min != null || filters.max != null}>
          <summary className={summary}>Rango de precios {arrow}</summary>
          <div className="pb-7 sm:pr-[10px]">
            <div className="grid grid-cols-2 gap-4 min-[375px]:gap-[33px]">
              {(["Precio mínimo", "Precio máximo"] as const).map((label, i) => (
                <label key={label} className="flex h-12 min-w-0 flex-col justify-center border border-black/45 px-[10px] focus-within:border-black">
                  <span className="text-[10px] tracking-[0.025em] text-black/70">{label}</span>
                  <span className="flex items-center gap-1 text-sm">
                    <input type="text" inputMode="numeric" maxLength={8} aria-label={label}
                      aria-invalid={invalid} aria-describedby={invalid ? "price-error" : undefined}
                      value={prices[i]} placeholder={String(i ? maxPrice : 0)}
                      onChange={event => {
                        const value = event.target.value
                        if (/^\d*$/.test(value)) edit(search, i ? [prices[0], value] : [value, prices[1]])
                      }}
                      className="min-w-0 flex-1 bg-transparent text-base tabular-nums outline-none sm:text-sm" />
                    <span aria-hidden>S/</span>
                  </span>
                </label>
              ))}
            </div>
            {invalid && <p id="price-error" role="alert" className="mt-2 text-xs text-red-800">
              {low > high ? "El mínimo no puede superar el máximo." : `El precio máximo es S/ ${maxPrice}.`}
            </p>}
            <Slider.Root min={0} max={maxPrice} step={1}
              value={invalid ? [0, maxPrice] : [low, high]}
              onValueChange={([min, max]) => edit(search, [String(min), String(max)])}
              className="relative mt-[22px] flex h-11 touch-none select-none items-center">
              <Slider.Track className="relative h-[2px] grow bg-black/15">
                <Slider.Range className="absolute h-full bg-black" />
              </Slider.Track>
              {["Precio mínimo en soles", "Precio máximo en soles"].map(label => (
                <Slider.Thumb key={label} aria-label={label}
                  className="block size-[30px] rounded-full border border-black/70 bg-white shadow-sm focus-visible:rounded-full!" />
              ))}
            </Slider.Root>
          </div>
        </details>
      </div>
      <div className="grid shrink-0 grid-cols-2 gap-[13px] border-t border-black/10 px-[13px] pb-[max(25px,env(safe-area-inset-bottom))] pt-5 max-[360px]:px-0 sm:pb-[clamp(24px,9.7dvh,82px)] [@media(max-height:620px)]:pt-2 [@media(max-height:620px)]:pb-[max(8px,env(safe-area-inset-bottom))]">
        <Link href={resetHref} onNavigate={finish} className={cn(action, "flex items-center justify-center bg-white hover:bg-black hover:text-white")}>
          Restablecer todo
        </Link>
        <button type="submit" aria-live="polite" disabled={invalid}
          className={cn(action, "bg-black text-white hover:bg-white hover:text-black disabled:opacity-50")}>
          {count}
        </button>
      </div>
    </form>
  )
}
