"use client";

// Shop grid for /tienda and the base category pages. The filters live in the URL
// (category, search, sort, min, max): links can be shared, Back restores them and the
// first page comes from the server. More pieces load on demand ("Ver más piezas").

import { useState, useEffect, useMemo, useCallback, useRef } from "react";
import Link from "next/link";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, useGSAP);
}
import { createClient } from "@/lib/supabase/client";
import type { Product } from "@/lib/types";
import { upcomingCarterasProducts } from "@/lib/constants";
import {
  PAGE_SIZE,
  SORT_OPTIONS,
  parseShopParams,
  searchFilter,
  shopHref,
  type ShopCategory,
  type ShopFilters,
} from "@/lib/catalog";
import ProductCard from "@/features/products/product-card";
import { CategoryBanner } from "@/features/brand/category-banner";
import { Header } from "@/components/layout/header";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Search, Loader2, Settings2, X, ArrowRight, ArrowDownUp, Check, Sparkles } from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { useStudioConfig } from "@/features/studio/components/shell/studio-preview-provider";

interface TiendaContentProps {
  initialProducts: Product[];
  initialCount: number;
  initialCategories: ShopCategory[];
  defaultCategory?: string;
}

const PRODUCT_SELECT = "*, category:categories!products_category_id_fkey(*)";

const sameFilters = (a: ShopFilters, b: ShopFilters) =>
  a.search === b.search && a.category === b.category && a.sort === b.sort && a.min === b.min && a.max === b.max;

export function TiendaContent({
  initialProducts,
  initialCount,
  initialCategories,
  defaultCategory,
}: TiendaContentProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const supabase = useMemo(() => createClient(), []);
  const containerRef = useRef<HTMLDivElement>(null);
  const categories = initialCategories;

  const filters = useMemo(() => parseShopParams(searchParams, defaultCategory), [searchParams, defaultCategory]);
  const serverFilters = useMemo<ShopFilters>(
    () => ({ search: "", category: defaultCategory || "todos", sort: "featured", min: null, max: null }),
    [defaultCategory],
  );

  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [totalCount, setTotalCount] = useState(initialCount);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [sortOpen, setSortOpen] = useState(false);
  const requestId = useRef(0);

  const { toast } = useToast();
  const [selectedWaitlistProduct, setSelectedWaitlistProduct] = useState<Product | null>(null);
  const [waitlistEmail, setWaitlistEmail] = useState("");
  const [isSubmittingWaitlist, setIsSubmittingWaitlist] = useState(false);
  const [subscribedWaitlistIds, setSubscribedWaitlistIds] = useState<string[]>([]);

  const handleWaitlistSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!waitlistEmail || !waitlistEmail.includes("@")) {
      toast({
        title: "Correo no válido",
        description: "Ingresa una dirección de correo válida.",
        variant: "destructive",
      });
      return;
    }
    if (!selectedWaitlistProduct) return;

    setIsSubmittingWaitlist(true);
    try {
      const res = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: waitlistEmail,
          productId: selectedWaitlistProduct.id,
          productName: selectedWaitlistProduct.name,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "No pudimos registrar tu correo.");

      setSubscribedWaitlistIds((prev) => [...prev, selectedWaitlistProduct.id]);
      setSelectedWaitlistProduct(null);
      setWaitlistEmail("");
      toast({
        title: "¡Lista VIP Confirmada!",
        description: "Te notificaremos en exclusiva 24 horas antes del lanzamiento público.",
      });
    } catch (err) {
      toast({
        title: "No se pudo completar",
        description: err instanceof Error ? err.message : "Intenta de nuevo en unos minutos.",
        variant: "destructive",
      });
    } finally {
      setIsSubmittingWaitlist(false);
    }
  };

  // Highest price for the slider: from the first page, then the real one from the catalog
  const [maxPrice, setMaxPrice] = useState(() =>
    Math.max(200, ...initialProducts.map((p) => Math.ceil(Number(p.price) || 0))),
  );
  useEffect(() => {
    let alive = true;
    supabase
      .from("products")
      .select("price")
      .order("price", { ascending: false })
      .limit(1)
      .maybeSingle()
      .then(({ data }) => {
        if (alive && data?.price) setMaxPrice(Math.ceil(Number(data.price)));
      });
    return () => {
      alive = false;
    };
  }, [supabase]);

  /** Moves to another shop state: same page → replace (no scroll jump); other page → push */
  const navigate = useCallback(
    (patch: Partial<ShopFilters>) => {
      const href = shopHref({ ...filters, ...patch });
      if (href.split("?")[0] === pathname) router.replace(href, { scroll: false });
      else router.push(href);
    },
    [filters, pathname, router],
  );
  const hrefFor = useCallback((patch: Partial<ShopFilters>) => shopHref({ ...filters, ...patch }), [filters]);

  // Search box: typed locally, written to the URL after a pause
  const [localSearch, setLocalSearch] = useState(filters.search);
  useEffect(() => setLocalSearch(filters.search), [filters.search]);
  useEffect(() => {
    const next = localSearch.trim();
    if (next === filters.search) return;
    const t = setTimeout(() => navigate({ search: next }), 450);
    return () => clearTimeout(t);
  }, [localSearch, filters.search, navigate]);

  // Price slider: same idea
  const urlRange = useMemo<[number, number]>(
    () => [filters.min ?? 0, Math.min(filters.max ?? maxPrice, maxPrice)],
    [filters.min, filters.max, maxPrice],
  );
  const [priceRange, setPriceRange] = useState<number[]>(urlRange);
  useEffect(() => setPriceRange(urlRange), [urlRange]);
  useEffect(() => {
    const [lo, hi] = priceRange;
    const min = lo > 0 ? lo : null;
    const max = hi < maxPrice ? hi : null;
    if (min === filters.min && max === filters.max) return;
    const t = setTimeout(() => navigate({ min, max }), 400);
    return () => clearTimeout(t);
  }, [priceRange, maxPrice, filters.min, filters.max, navigate]);

  const activeCategory = useMemo(
    () => (filters.category === "todos" ? null : categories.find((c) => c.slug === filters.category || c.id === filters.category) ?? null),
    [filters.category, categories],
  );

  const fetchPage = useCallback(
    async (f: ShopFilters, from: number) => {
      let query = supabase.from("products").select(PRODUCT_SELECT, { count: "exact" });
      const search = searchFilter(f.search);
      if (search) query = query.or(search);
      if (f.category !== "todos") {
        const cat = categories.find((c) => c.slug === f.category || c.id === f.category);
        // Unknown category, or a base page without a database row: nothing to list
        if (!cat || !/^[0-9a-f-]{36}$/i.test(cat.id)) return { rows: [] as Product[], count: 0 };
        query = cat.kind === "collection" ? query.eq("collection_id", cat.id) : query.eq("category_id", cat.id);
      }
      if (f.min != null) query = query.gte("price", f.min);
      if (f.max != null) query = query.lte("price", f.max);
      switch (f.sort) {
        case "price-asc":
          query = query.order("price", { ascending: true });
          break;
        case "price-desc":
          query = query.order("price", { ascending: false });
          break;
        case "newest":
          query = query.order("created_at", { ascending: false });
          break;
        default:
          query = query.order("featured", { ascending: false }).order("created_at", { ascending: false });
      }
      const { data, count, error } = await query.order("id").range(from, from + PAGE_SIZE - 1);
      if (error) throw error;
      return { rows: (data as unknown as Product[]) ?? [], count: count ?? 0 };
    },
    [supabase, categories],
  );

  const loadFirstPage = useCallback(async () => {
    const id = ++requestId.current;
    if (sameFilters(filters, serverFilters)) {
      setProducts(initialProducts);
      setTotalCount(initialCount);
      setLoadError(false);
      setLoading(false);
      return;
    }
    setLoading(true);
    setLoadError(false);
    try {
      const { rows, count } = await fetchPage(filters, 0);
      if (id !== requestId.current) return;
      const onlyCarteras = filters.category === "carteras" && !filters.search && filters.min == null && filters.max == null;
      if (onlyCarteras && rows.length === 0) {
        setProducts(upcomingCarterasProducts as Product[]);
        setTotalCount(upcomingCarterasProducts.length);
      } else {
        setProducts(rows);
        setTotalCount(count);
      }
    } catch (err) {
      if (id !== requestId.current) return;
      console.error("[TIENDA] Error loading products:", err);
      setLoadError(true);
      setProducts([]);
    } finally {
      if (id === requestId.current) setLoading(false);
    }
  }, [filters, serverFilters, fetchPage, initialProducts, initialCount]);

  useEffect(() => {
    loadFirstPage();
  }, [loadFirstPage]);

  const isPlaceholderList = products.length > 0 && products.every((p) => !/^[0-9a-f-]{36}$/i.test(p.id));
  const hasMore = !isPlaceholderList && products.length < totalCount;

  const loadMore = async () => {
    const id = requestId.current;
    setLoadingMore(true);
    try {
      const { rows, count } = await fetchPage(filters, products.length);
      if (id !== requestId.current) return;
      setProducts((prev) => [...prev, ...rows.filter((r) => !prev.some((p) => p.id === r.id))]);
      setTotalCount(count);
    } catch (err) {
      console.error("[TIENDA] Error loading more products:", err);
      toast({ title: "No se pudieron cargar más piezas", description: "Inténtalo de nuevo en unos segundos.", variant: "destructive" });
    } finally {
      setLoadingMore(false);
    }
  };

  const pageTitle = activeCategory
    ? activeCategory.name
    : filters.category !== "todos"
      ? filters.category.charAt(0).toUpperCase() + filters.category.slice(1).replace(/-/g, " ")
      : "Tienda";
  const pageDescription =
    activeCategory?.description ||
    "Explora nuestra cuidada selección de joyería artesanal. Cada pieza es diseñada para realzar tu estilo con elegancia discreta.";

  const { config: studioConfig } = useStudioConfig();
  const motionConfig = studioConfig.motion;
  const animatedCount = useRef(0);

  // Reveal only the cards that were not on screen yet (a new filter starts over)
  useEffect(() => {
    animatedCount.current = 0;
  }, [filters]);
  useGSAP(
    () => {
      const cards = gsap.utils.toArray<HTMLElement>(".product-card-gsap").slice(animatedCount.current);
      animatedCount.current = products.length;
      if (cards.length === 0) return;
      if (!motionConfig.enabled) {
        gsap.set(cards, { opacity: 1, clipPath: "inset(0% 0% 0% 0%)" });
        return;
      }
      gsap.fromTo(
        cards,
        { opacity: 0, clipPath: "inset(15% 0 0 0)" },
        {
          opacity: 1,
          clipPath: "inset(0% 0% 0% 0%)",
          duration: motionConfig.defaultDuration,
          stagger: motionConfig.staggerDelay,
          ease: "power4.out",
          scrollTrigger: motionConfig.scrollTrigger ? { trigger: cards[0], start: "top 90%" } : undefined,
        },
      );
    },
    { dependencies: [products, motionConfig], scope: containerRef },
  );

  const hasActiveFilters =
    filters.category !== (defaultCategory || "todos") || !!filters.search || filters.min != null || filters.max != null || filters.sort !== "featured";
  const resetHref = shopHref({ search: "", category: "todos", sort: "featured", min: null, max: null });

  return (
    <div ref={containerRef} className="min-h-screen flex flex-col bg-[#f2efe9]">
      <Header variant="transparent" />
      <main className="flex-1">
        <CategoryBanner title={pageTitle} description={pageDescription} breadcrumbCategory="Tienda" />
        <div className="container mx-auto px-1 md:px-4 pt-2 pb-12 lg:pt-2 lg:pb-16 max-w-[1600px]">
          <div className="w-full">
            <div className="flex flex-col w-full min-w-0">
              {/* Filters Toolbar */}
              <div className="flex flex-row justify-between items-center mb-0 pb-0 gap-3">
                <p className="text-[13px] md:text-sm font-medium text-black whitespace-nowrap" aria-live="polite">
                  {loading ? "Buscando…" : `${totalCount} ${totalCount === 1 ? "pieza" : "piezas"}`}
                </p>

                <div className="flex items-center gap-2 md:gap-3">
                  <Sheet open={filtersOpen} onOpenChange={setFiltersOpen}>
                    <SheetTrigger asChild>
                      <Button
                        variant="outline"
                        className="h-12 md:h-13 px-6 md:px-10 rounded-full border border-black/20 hover:bg-[#f2efe9] bg-white text-black font-medium gap-2 md:gap-3 text-sm md:text-[17px] shadow-none transition-all duration-300"
                      >
                        <Settings2 className="h-4.5 w-4.5 md:h-5 md:w-5" strokeWidth={1.5} aria-hidden="true" />
                        Filtros
                      </Button>
                    </SheetTrigger>
                    <SheetContent side="left" className="w-75 sm:w-100 border-r-0 bg-white p-8 overflow-y-auto">
                      <SheetHeader className="mb-8 text-left">
                        <SheetTitle className="font-serif text-3xl font-light">Filtros</SheetTitle>
                      </SheetHeader>
                      <FiltersContent
                        searchTerm={localSearch}
                        setSearchTerm={setLocalSearch}
                        category={filters.category}
                        categories={categories}
                        hrefFor={hrefFor}
                        onNavigate={() => setFiltersOpen(false)}
                        priceRange={priceRange}
                        setPriceRange={setPriceRange}
                        maxPrice={maxPrice}
                        showReset={hasActiveFilters}
                        resetHref={resetHref}
                      />
                    </SheetContent>
                  </Sheet>

                  <Sheet open={sortOpen} onOpenChange={setSortOpen}>
                    <SheetTrigger asChild>
                      <Button
                        variant="outline"
                        className="h-12 md:h-13 px-8 md:px-10 rounded-full border border-black/20 hover:bg-[#f2efe9] bg-white text-black font-medium gap-2 md:gap-3 text-sm md:text-[17px] shadow-none transition-all duration-300"
                      >
                        <ArrowDownUp className="h-4.5 w-4.5 md:h-5 md:w-5" strokeWidth={1.5} aria-hidden="true" />
                        Ordenar
                      </Button>
                    </SheetTrigger>
                    <SheetContent side="right" className="w-75 sm:w-100 border-l-0 bg-white p-8">
                      <SheetHeader className="mb-8 text-left">
                        <SheetTitle className="font-serif text-3xl font-light">Ordenar</SheetTitle>
                      </SheetHeader>
                      <div className="flex flex-col gap-4" role="group" aria-label="Ordenar por">
                        {SORT_OPTIONS.map((option) => (
                          <button
                            key={option.value}
                            type="button"
                            aria-pressed={filters.sort === option.value}
                            onClick={() => {
                              navigate({ sort: option.value });
                              setSortOpen(false);
                            }}
                            className="flex items-center justify-between text-left py-3 text-sm font-normal text-black/80 hover:text-black transition-colors"
                          >
                            <span>{option.label}</span>
                            {filters.sort === option.value && <Check className="h-4 w-4 text-black" strokeWidth={1.5} aria-hidden="true" />}
                          </button>
                        ))}
                      </div>
                    </SheetContent>
                  </Sheet>
                </div>
              </div>

              {loadError ? (
                <div className="flex flex-col items-center justify-center py-24 text-center">
                  <div className="w-16 h-16 rounded-full bg-black/5 flex items-center justify-center mb-6">
                    <X className="w-6 h-6 text-black/60" strokeWidth={1} aria-hidden="true" />
                  </div>
                  <h2 className="text-2xl font-serif font-light mb-2">No pudimos cargar las piezas</h2>
                  <p className="text-black/60 font-light max-w-md mb-8">Revisa tu conexión e inténtalo de nuevo.</p>
                  <Button
                    onClick={() => loadFirstPage()}
                    className="h-12 px-8 bg-black text-white border border-black hover:bg-white hover:text-black rounded-none uppercase tracking-widest text-[10px] font-medium transition-all duration-300"
                  >
                    Intentar de nuevo
                  </Button>
                </div>
              ) : loading && products.length === 0 ? (
                <div className="flex flex-col justify-center items-center py-32 opacity-60" role="status">
                  <Loader2 className="h-8 w-8 animate-spin text-black mb-4" strokeWidth={1} aria-hidden="true" />
                  <span className="text-xs uppercase tracking-widest font-medium text-black">Cargando colección…</span>
                </div>
              ) : products.length > 0 ? (
                <>
                  <div
                    className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-4 md:gap-6 lg:gap-8 products-grid-gsap transition-opacity duration-300 mt-4"
                    style={{ opacity: loading ? 0.5 : 1 }}
                    aria-busy={loading}
                  >
                    {products.map((product, index) => {
                      const isSubscribed = subscribedWaitlistIds.includes(product.id);
                      const isCartera = filters.category === "carteras" || product.category?.slug === "carteras";
                      return (
                        <div key={product.id}>
                          <ProductCard
                            product={product}
                            index={index}
                            badge={isCartera ? "Próximamente" : undefined}
                            customButtonText={isCartera ? (isSubscribed ? "Avisado" : "AVÍSAME AL LANZAR") : undefined}
                            onCustomClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              setSelectedWaitlistProduct(product);
                            }}
                          />
                        </div>
                      );
                    })}
                  </div>

                  {(hasMore || products.length > PAGE_SIZE) && (
                    <div className="flex flex-col items-center gap-4 pt-12">
                      <p className="text-xs text-black/60 tabular-nums">
                        Viendo {products.length} de {totalCount} piezas
                      </p>
                      <div className="w-40 h-px bg-black/10 relative overflow-hidden" aria-hidden="true">
                        <div className="absolute inset-y-0 left-0 bg-black" style={{ width: `${Math.min(100, (products.length / Math.max(totalCount, 1)) * 100)}%` }} />
                      </div>
                      {hasMore && (
                        <Button
                          onClick={loadMore}
                          disabled={loadingMore}
                          className="h-12 px-10 bg-black text-white border border-black hover:bg-white hover:text-black rounded-none uppercase tracking-widest text-[10px] font-medium transition-all duration-300"
                        >
                          {loadingMore ? <Loader2 className="w-4 h-4 animate-spin mr-2" aria-hidden="true" /> : null}
                          {loadingMore ? "Cargando…" : "Ver más piezas"}
                        </Button>
                      )}
                    </div>
                  )}
                </>
              ) : (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex flex-col items-center justify-center py-24 text-center border border-black/5 bg-white p-8 mt-4"
                >
                  <div className="w-16 h-16 rounded-full bg-black/5 flex items-center justify-center mb-6">
                    <Search className="w-6 h-6 text-black/60" strokeWidth={1} aria-hidden="true" />
                  </div>
                  <h2 className="text-2xl font-serif font-light mb-2">
                    {filters.search ? `Sin resultados para “${filters.search}”` : "Ninguna pieza encontrada"}
                  </h2>
                  <p className="text-black/60 font-light max-w-md mb-8">
                    Prueba con otra palabra, amplía el rango de precios o explora otra categoría.
                  </p>
                  <Button
                    asChild
                    className="h-12 px-8 bg-black text-white border border-black hover:bg-white hover:text-black rounded-none uppercase tracking-widest text-[10px] font-medium transition-all duration-300 group"
                  >
                    <Link href={resetHref}>
                      Ver la colección completa
                      <ArrowRight className="w-4 h-4 ml-2 opacity-0 -mr-6 group-hover:opacity-100 group-hover:mr-0 transition-all duration-300" aria-hidden="true" />
                    </Link>
                  </Button>
                </motion.div>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Waitlist Modal for Carteras */}
      <Dialog open={!!selectedWaitlistProduct} onOpenChange={(open) => !open && setSelectedWaitlistProduct(null)}>
        <DialogContent className="sm:max-w-md bg-white border border-black/10 rounded-none p-6 md:p-8 text-black">
          <DialogHeader className="text-left space-y-2">
            <div className="inline-flex items-center gap-2 text-[10px] uppercase tracking-widest font-bold text-[#B59D7C]">
              <Sparkles className="w-3.5 h-3.5" />
              Lanzamiento Exclusivo Carteras
            </div>
            <DialogTitle className="text-xl font-serif font-light text-black">
              {selectedWaitlistProduct?.name}
            </DialogTitle>
            <DialogDescription className="text-xs text-black/60 font-light">
              Regístrate para recibir acceso prioritario y aviso directo cuando esta pieza esté disponible.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleWaitlistSubmit} className="space-y-4 pt-4">
            <div>
              <label className="text-[10px] uppercase tracking-widest font-bold text-black/60 block mb-2">
                Correo Electrónico
              </label>
              <Input
                type="email"
                placeholder="tu@email.com"
                value={waitlistEmail}
                onChange={(e) => setWaitlistEmail(e.target.value)}
                className="rounded-none border-black/20 focus-visible:ring-0 focus-visible:border-black text-sm h-11"
                required
              />
            </div>

            <div className="pt-2 flex items-center justify-end gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => setSelectedWaitlistProduct(null)}
                className="rounded-none border-black/20 text-xs uppercase tracking-widest h-10 px-4"
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                disabled={isSubmittingWaitlist}
                className="rounded-none bg-black text-white hover:bg-black/80 text-xs uppercase tracking-widest h-10 px-6"
              >
                {isSubmittingWaitlist ? "Registrando..." : "Confirmar Aviso"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function FiltersContent({
  searchTerm,
  setSearchTerm,
  category,
  categories,
  hrefFor,
  onNavigate,
  priceRange,
  setPriceRange,
  maxPrice,
  showReset,
  resetHref,
}: {
  searchTerm: string;
  setSearchTerm: (val: string) => void;
  category: string;
  categories: ShopCategory[];
  hrefFor: (patch: Partial<ShopFilters>) => string;
  onNavigate: () => void;
  priceRange: number[];
  setPriceRange: (val: number[]) => void;
  maxPrice: number;
  showReset: boolean;
  resetHref: string;
}) {
  const baseCategories = categories.filter((c) => c.kind === "category");
  const collections = categories.filter((c) => c.kind === "collection");
  const linkClass = (active: boolean) =>
    `text-left text-sm transition-colors ${active ? "text-black font-semibold" : "text-black/80 hover:text-black font-normal"}`;

  return (
    <div className="space-y-10">
      <div className="space-y-4">
        <label htmlFor="shop-search" className="font-serif text-lg font-light text-black block">
          Buscar
        </label>
        <div className="relative">
          <input
            id="shop-search"
            type="search"
            enterKeyHint="search"
            placeholder="Buscar piezas…"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            maxLength={80}
            className="w-full text-base font-normal border-0 border-b border-black/30 rounded-none px-0 py-2 pr-6 bg-white text-black placeholder:text-black/40 focus:outline-none focus:border-black transition-colors"
          />
          <Search className="absolute right-0 top-1/2 -translate-y-1/2 h-4 w-4 text-black" aria-hidden="true" />
        </div>
      </div>

      <nav aria-label="Categorías" className="space-y-4">
        <h3 className="font-serif text-lg font-light text-black">Categoría</h3>
        <ul className="flex flex-col gap-3">
          <li>
            <Link href={hrefFor({ category: "todos" })} onClick={onNavigate} className={linkClass(category === "todos")} aria-current={category === "todos" ? "page" : undefined}>
              Todas las piezas
            </Link>
          </li>
          {baseCategories.map((cat) => {
            const active = category === cat.slug || category === cat.id;
            return (
              <li key={cat.id}>
                <Link href={hrefFor({ category: cat.slug })} onClick={onNavigate} className={linkClass(active)} aria-current={active ? "page" : undefined}>
                  {cat.name}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {collections.length > 0 && (
        <nav aria-label="Colecciones" className="space-y-4">
          <h3 className="font-serif text-lg font-light text-black">Colecciones especiales</h3>
          <ul className="flex flex-col gap-3">
            {collections.map((cat) => {
              const active = category === cat.slug || category === cat.id;
              return (
                <li key={cat.id}>
                  <Link href={hrefFor({ category: cat.slug })} onClick={onNavigate} className={linkClass(active)} aria-current={active ? "page" : undefined}>
                    {cat.name}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      )}

      <div className="space-y-6">
        <h3 className="font-serif text-lg font-light text-black" id="price-range-label">
          Rango de precios
        </h3>
        <Slider
          min={0}
          max={maxPrice}
          step={1}
          value={priceRange}
          onValueChange={setPriceRange}
          aria-labelledby="price-range-label"
          className="w-full"
        />
        <div className="flex justify-between text-[11px] font-semibold tracking-widest text-black/80">
          <span>{formatPrice(priceRange[0])}</span>
          <span>{formatPrice(priceRange[1])}</span>
        </div>
      </div>

      {showReset && (
        <Button
          asChild
          className="w-full h-12 bg-black text-white border border-black hover:bg-white hover:text-black rounded-none uppercase tracking-widest text-[10px] font-medium transition-all duration-300"
        >
          <Link href={resetHref} onClick={onNavigate}>
            Limpiar filtros
          </Link>
        </Button>
      )}
    </div>
  );
}
