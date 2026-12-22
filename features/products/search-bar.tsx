"use client"

import { useEffect, useRef, useState } from "react"
import { Search, X } from "lucide-react"
import { useRouter } from "next/navigation"

export function SearchBar({ initialQuery, editing, onClose }: { initialQuery: string; editing: boolean; onClose: () => void }) {
  const router = useRouter()
  const [value, setValue] = useState(initialQuery)
  const [suggestions, setSuggestions] = useState<string[]>([])
  const [expanded, setExpanded] = useState(false)
  const input = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (editing) input.current?.select()
  }, [editing])

  useEffect(() => {
    const term = value.trim()
    if (!expanded || term.length < 2) return
    const controller = new AbortController()
    const timer = setTimeout(async () => {
      try {
        const response = await fetch(`/api/search/suggestions?q=${encodeURIComponent(term)}`, { signal: controller.signal })
        if (!response.ok) return
        const data = await response.json()
        if (!controller.signal.aborted) setSuggestions(data.suggestions ?? [])
      } catch {
        // The search form still works when suggestions are unavailable.
      }
    }, 300)
    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [value, expanded])

  function submit(text: string) {
    const term = text.trim()
    setExpanded(false)
    if (!term) {
      setValue("")
      router.replace("/buscar")
      input.current?.focus()
      return
    }
    if (term !== initialQuery) router.push(`/buscar?q=${encodeURIComponent(term)}`)
    onClose()
  }

  return (
    <form
      role="search"
      className="relative mx-auto w-full max-w-[540px] text-left lg:mx-0"
      onSubmit={event => { event.preventDefault(); submit(value) }}
      onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setExpanded(false) }}
      onKeyDown={event => {
        if (event.key !== "Escape") return
        if (expanded && suggestions.length) {
          input.current?.focus()
          setExpanded(false)
        } else onClose()
      }}
    >
      <div className="flex items-center border-b border-black/60 bg-white focus-within:outline-2">
        <button type="submit" aria-label="Buscar" className="grid size-12 shrink-0 place-items-center">
          <Search size={20} strokeWidth={1.5} aria-hidden />
        </button>
        <input ref={input} aria-label="Buscar piezas" placeholder="Buscar piezas" autoComplete="off"
          enterKeyHint="search" value={value} className="h-12 min-w-0 flex-1 text-base outline-none"
          onChange={event => { setValue(event.target.value); setSuggestions([]); setExpanded(true) }}
          onFocus={() => setExpanded(true)} />
        {value && (
          <button type="button" aria-label="Limpiar búsqueda" onClick={() => submit("")}
            className="grid size-12 shrink-0 place-items-center">
            <X size={19} strokeWidth={1.5} aria-hidden />
          </button>
        )}
      </div>
      {expanded && suggestions.length > 0 && (
        <div className="absolute inset-x-0 top-full z-40 max-h-[40svh] overflow-y-auto border border-black/10 bg-white">
          {suggestions.map((suggestion, index) => (
            <button key={index} type="button" onClick={() => submit(suggestion)}
              className="flex min-h-12 w-full items-center gap-3 px-4 py-2 text-left text-sm wrap-anywhere hover:bg-[#f2efe9] focus-visible:bg-[#f2efe9]">
              <Search className="size-4 shrink-0" strokeWidth={1.5} aria-hidden />
              {suggestion}
            </button>
          ))}
        </div>
      )}
    </form>
  )
}
