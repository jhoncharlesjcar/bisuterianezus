"use client"

import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from "react"
import type { Product, SearchFilters, SearchResults } from "./types"

interface SearchContextType {
  query: string
  filters: SearchFilters
  results: Product[]
  total: number
  page: number
  isSearching: boolean
  loadError: boolean
  setFilters: (filters: SearchFilters) => void
  search: (term: string, page?: number) => Promise<void>
}

const SearchContext = createContext<SearchContextType | undefined>(undefined)

export function SearchProvider({ children }: { children: ReactNode }) {
  const [filters, setFilters] = useState<SearchFilters>({})
  const [query, setQuery] = useState("")
  const [results, setResults] = useState<Product[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(0)
  const [isSearching, setIsSearching] = useState(false)
  const [loadError, setLoadError] = useState(false)
  const active = useRef<AbortController | null>(null)

  const search = useCallback(async (term: string, nextPage = 1) => {
    active.current?.abort()
    const request = new AbortController()
    active.current = request
    setQuery(term)
    setLoadError(false)
    setIsSearching(Boolean(term))
    if (nextPage === 1) {
      setResults([])
      setTotal(0)
      setPage(0)
    }
    if (!term) return

    const params = new URLSearchParams({ q: term, page: String(nextPage) })
    if (filters.categories?.length) params.set("categories", filters.categories.join(","))
    if (filters.minPrice != null) params.set("minPrice", String(filters.minPrice))
    if (filters.maxPrice != null) params.set("maxPrice", String(filters.maxPrice))
    if (filters.inStock != null) params.set("inStock", String(filters.inStock))
    if (filters.sortBy) params.set("sortBy", filters.sortBy)

    try {
      const response = await fetch(`/api/search?${params}`, { signal: request.signal })
      if (!response.ok) throw new Error("Search failed")
      const data: SearchResults = await response.json()
      if (request.signal.aborted) return
      setResults(previous => nextPage === 1 ? data.products : [...previous, ...data.products])
      setTotal(data.total)
      setPage(data.page)
    } catch {
      if (!request.signal.aborted) setLoadError(true)
    } finally {
      if (!request.signal.aborted) setIsSearching(false)
    }
  }, [filters])

  return (
    <SearchContext.Provider value={{ query, filters, results, total, page, isSearching, loadError, setFilters, search }}>
      {children}
    </SearchContext.Provider>
  )
}

export function useSearch() {
  const context = useContext(SearchContext)
  if (!context) throw new Error("useSearch must be used within a SearchProvider")
  return context
}
