"use client"

import { useEffect, useState, Suspense } from "react"
import { useSearchParams } from "next/navigation"
import { Header } from "@/components/layout/header"
import { SearchBar } from "@/features/products/search-bar"
import { SearchFilters } from "@/features/products/search-filters"
import ProductCard from "@/features/products/product-card"
import { useSearch } from "@/lib/search-context"
import { Skeleton } from "@/components/ui/skeleton"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { SlidersHorizontal, Loader2 } from "lucide-react"

function SearchResultsContent() {
    const searchParams = useSearchParams()
    const { query, setQuery, results, isSearching, search } = useSearch()
    const [initialized, setInitialized] = useState(false)

    useEffect(() => {
        const queryParam = searchParams.get("q")
        if (queryParam && !initialized) {
            setQuery(queryParam)
            setInitialized(true)
        }
    }, [searchParams, setQuery, initialized])

    useEffect(() => {
        if (initialized && query) {
            search()
        }
    }, [initialized, query, search])

    return (
        <div className="min-h-screen">
            <Header variant="solid" />

            <main className="container mx-auto px-4 pt-24 pb-8 md:pt-32">
                {/* Search Header */}
                <div className="mb-8">
                    <h1 className="mb-4 text-3xl font-serif font-light">Resultados de Búsqueda</h1>
                    <SearchBar />
                    
                    <div className="mt-4 flex items-center justify-between gap-4">
                        {query && (
                            <p className="text-muted-foreground text-sm">
                                {isSearching ? (
                                    "Buscando..."
                                ) : (
                                    <>
                                        {results.length} resultado{results.length !== 1 ? "s" : ""} para &quot;{query}&quot;
                                    </>
                                )}
                            </p>
                        )}

                        {/* Mobile Filters Trigger */}
                        <div className="lg:hidden">
                            <Sheet>
                                <SheetTrigger asChild>
                                    <Button variant="outline" size="sm" className="gap-2 text-xs uppercase tracking-wider rounded-none">
                                        <SlidersHorizontal className="h-4 w-4" />
                                        Filtros
                                    </Button>
                                </SheetTrigger>
                                <SheetContent side="left" className="w-full max-w-xs overflow-y-auto">
                                    <SheetHeader className="mb-4">
                                        <SheetTitle className="text-left font-serif font-light text-xl">Filtrar Productos</SheetTitle>
                                    </SheetHeader>
                                    <SearchFilters />
                                </SheetContent>
                            </Sheet>
                        </div>
                    </div>
                </div>

                <div className="grid gap-8 lg:grid-cols-4">
                    {/* Desktop Filters Sidebar */}
                    <aside className="hidden lg:block lg:col-span-1">
                        <SearchFilters />
                    </aside>

                    {/* Results Grid */}
                    <div className="lg:col-span-3">
                        {isSearching ? (
                            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                                {[...Array(6)].map((_, i) => (
                                    <div key={i} className="space-y-4">
                                        <Skeleton className="aspect-square w-full" />
                                        <Skeleton className="h-4 w-3/4" />
                                        <Skeleton className="h-4 w-1/2" />
                                    </div>
                                ))}
                            </div>
                        ) : results.length > 0 ? (
                            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                                {results.map((product) => (
                                    <ProductCard key={product.id} product={product} />
                                ))}
                            </div>
                        ) : query ? (
                            <div className="flex min-h-100 flex-col items-center justify-center text-center">
                                <h3 className="text-2xl font-serif font-light">No se encontraron resultados</h3>
                                <p className="mt-2 text-muted-foreground">
                                    Intenta ajustar tus filtros o buscar con otros términos
                                </p>
                            </div>
                        ) : (
                            <div className="flex min-h-100 flex-col items-center justify-center text-center">
                                <h3 className="text-2xl font-serif font-light">Comienza tu búsqueda</h3>
                                <p className="mt-2 text-muted-foreground">
                                    Usa la barra de búsqueda para encontrar productos
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </main>
        </div>
    )
}

export default function SearchPage() {
    return (
        <Suspense fallback={
            <div className="min-h-screen flex items-center justify-center bg-[#FAFAFA]">
                <Loader2 className="h-8 w-8 animate-spin text-black/60" />
            </div>
        }>
            <SearchResultsContent />
        </Suspense>
    )
}
