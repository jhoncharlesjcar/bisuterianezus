"use client";

// Shop grid for /tienda and the base category pages. The filters live in the URL
// (category, search, sort, min, max): links can be shared, Back restores them and the
// first page comes from the server. More pieces load on demand ("Ver más piezas").

import { useState, useEffect, useMemo, useCallback, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { createClient } from "@/lib/supabase/client";
import type { Product } from "@/lib/types";
import { upcomingCarterasProducts, isUpcomingPiece } from "@/lib/constants";
import {
  PAGE_SIZE,
  parseShopParams,
  searchFilter,
  shopHref,
  type ShopCategory,
  type ShopFilters,
} from "@/lib/catalog";
import { groupProductCards } from "@/lib/product-presentation";
import ProductCard from "@/features/products/product-card";
import { CategoryBanner } from "@/features/brand/category-banner";
import { Header } from "@/components/layout/header";
import { ShopControls } from "@/features/products/shop-controls";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, Loader2, X, ArrowRight, Sparkles } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";

interface TiendaContentProps {
  initialProducts: Product[];
  initialCount: number;
  initialCategories: ShopCategory[];
  defaultCategory?: string;
  defaultDescription?: string;
}

const PRODUCT_SELECT = "*, category:categories!products_category_id_fkey(*)";
const CATEGORY_IMAGE_SIZES = "(max-width: 1024px) 50vw, (min-width: 1450px) 360px, 25vw";

const sameFilters = (a: ShopFilters, b: ShopFilters) =>
  a.search === b.search && a.category === b.category && a.sort === b.sort && a.min === b.min && a.max === b.max;

export function TiendaContent({
  initialProducts,
  initialCount,
  initialCategories,
  defaultCategory,
  defaultDescription,
}: TiendaContentProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const supabase = useMemo(() => createClient(), []);
  const categories = initialCategories;

  const filters = useMemo(() => parseShopParams(searchParams, defaultCategory), [searchParams, defaultCategory]);
  const serverFilters = useMemo<ShopFilters>(
    () => ({ search: "", category: defaultCategory || "todos", sort: "featured", min: null, max: null }),
    [defaultCategory],
  );

  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [loadedCategory, setLoadedCategory] = useState(serverFilters.category);
  const changingCategory = loadedCategory !== filters.category;
  const isCategory = filters.category !== "todos";
  const [totalCount, setTotalCount] = useState(initialCount);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const requestId = useRef(0);

  const { toast } = useToast();
  const [selectedWaitlistProduct, setSelectedWaitlistProduct] = useState<Product | null>(() =>
    initialProducts.find(p => isUpcomingPiece(p) && p.slug === searchParams.get("pieza")) ?? null
  );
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
        title: "Aviso registrado",
        description: "Te escribiremos cuando la pieza esté disponible.",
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
      setLoadedCategory(serverFilters.category);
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
        setProducts(upcomingCarterasProducts);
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
      if (id === requestId.current) {
        setLoadedCategory(filters.category);
        setLoading(false);
      }
    }
  }, [filters, serverFilters, fetchPage, initialProducts, initialCount]);

  useEffect(() => {
    loadFirstPage();
  }, [loadFirstPage]);

  const isPreviewList = !changingCategory && products.length > 0 && products.every(isUpcomingPiece);
  const hasMore = !isPreviewList && products.length < totalCount;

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
  const groups = useMemo(() => groupProductCards(products), [products]);
  const single = groups.length === 1 && !hasMore;

  const resetHref = shopHref({ search: "", category: "todos", sort: "featured", min: null, max: null });

  return (
    <div className={`min-h-screen flex flex-col ${isCategory ? "bg-[#efede4]" : "bg-[#f2efe9]"}`}>
      <Header variant="transparent" />
      <main className="flex-1">
        <div className="mx-auto pb-16 max-w-[1920px]">
          <CategoryBanner
            title={pageTitle}
            slug={filters.category}
            image={activeCategory?.image_url}
            description={isPreviewList ? "Elige una pieza para recibir el aviso de lanzamiento." :
              activeCategory?.description?.trim() || (filters.category === serverFilters.category ? defaultDescription : undefined)}
          />
          <div className={isCategory ? "mx-auto w-full max-w-[1450px]" : "w-full"}>
            <div className="flex flex-col w-full min-w-0 text-black">
              {/* Filters Toolbar */}
              <div className="flex flex-wrap justify-between items-center gap-1 px-2 min-[360px]:px-4 md:px-[26px] bg-white lg:bg-[#efede4] min-h-[60px] lg:min-h-16 py-1 mb-1 lg:mb-0">
                <p className="text-xs min-[360px]:text-[13px] font-normal tracking-[0.025rem] text-black whitespace-nowrap" aria-live="polite">
                  {loading || changingCategory ? "Buscando…" : `${totalCount} ${totalCount === 1 ? "referencia" : "referencias"}`}
                </p>

                {isPreviewList ? (
                  <Link href="/tienda" className="inline-flex items-center min-h-11 text-sm underline underline-offset-4">Ver tienda</Link>
                ) : (
                  <ShopControls
                    filters={filters}
                    categories={categories}
                    total={loading || changingCategory || loadError ? null : totalCount}
                    maxPrice={Math.max(maxPrice, filters.min ?? 0, filters.max ?? 0)}
                    resetHref={resetHref}
                    navigate={navigate}
                  />
                )}
              </div>

              {loadError && !changingCategory ? (
                <div className="flex flex-col items-center justify-center py-24 text-center">
                  <div className="w-16 h-16 rounded-full bg-black/5 flex items-center justify-center mb-6">
                    <X className="w-6 h-6 text-black/60" strokeWidth={1} aria-hidden="true" />
                  </div>
                  <h2 className="text-2xl font-serif font-light mb-2">No pudimos cargar las piezas</h2>
                  <p className="text-black/60 font-light max-w-md mb-8">Revisa tu conexión e inténtalo de nuevo.</p>
                  <Button
                    onClick={() => loadFirstPage()}
                    className="h-12 px-8 bg-black text-white border border-black hover:bg-white hover:text-black rounded-none text-sm tracking-[0.025rem] font-medium transition-colors duration-300"
                  >
                    Intentar de nuevo
                  </Button>
                </div>
              ) : changingCategory || (loading && products.length === 0) ? (
                <div className="flex flex-col justify-center items-center py-32 opacity-60" role="status">
                  <Loader2 className="h-8 w-8 animate-spin text-black mb-4" strokeWidth={1} aria-hidden="true" />
                  <span className="text-xs uppercase tracking-widest font-medium text-black">Cargando colección…</span>
                </div>
              ) : products.length > 0 ? (
                <>
                  <div
                    className={`grid gap-1 lg:gap-[5px] ${single ? "w-full max-w-md mx-auto grid-cols-1" : isCategory ? "grid-cols-2 min-[1025px]:grid-cols-4" : "grid-cols-2 md:grid-cols-3 lg:grid-cols-4"}`}
                    style={{ opacity: loading ? 0.5 : 1 }}
                    aria-busy={loading}
                  >
                    {groups.map(([product, ...alternatives], index) => {
                      const isSubscribed = subscribedWaitlistIds.includes(product.id);
                      if (!isUpcomingPiece(product)) {
                        return <ProductCard key={product.id} catalog product={product} alternatives={alternatives} single={single} index={index} imageSizes={isCategory ? CATEGORY_IMAGE_SIZES : undefined} />;
                      }
                      return (
                        <button
                          type="button"
                          key={product.id}
                          aria-haspopup="dialog"
                          onClick={() => setSelectedWaitlistProduct(product)}
                          className="group flex min-w-0 flex-col bg-white text-left focus-visible:outline-2 focus-visible:outline-offset-4"
                        >
                          <span className="relative block aspect-square w-full overflow-hidden bg-white">
                            <Image src={product.image_url!} alt="" fill loading={index < 4 ? "eager" : "lazy"}
                              sizes={CATEGORY_IMAGE_SIZES}
                              className="object-cover store-category-image" />
                          </span>
                          <span className="mt-5 mx-3 md:mx-7 text-xs tracking-[0.025rem] text-black/70">Próximamente</span>
                          <span className="mt-2 mx-3 md:mx-7 text-[13px] md:text-base">{product.name}</span>
                          <span className="mt-auto mx-3 md:mx-7 py-4 text-[13px] underline underline-offset-4">{isSubscribed ? "Aviso registrado" : "Avísame al lanzar"}</span>
                        </button>
                      );
                    })}
                  </div>

                  {single && (
                    <div className="text-center py-6">
                      <Link className="underline underline-offset-4" href="/tienda">Explorar todas las piezas</Link>
                    </div>
                  )}
                  {(hasMore || products.length > PAGE_SIZE) && (
                    <div className="flex flex-col items-center gap-4 pt-12">
                      <p className="text-sm text-black/75 tabular-nums">
                        Viendo {products.length} de {totalCount} referencias
                      </p>
                      <div className="w-40 h-px bg-black/10 relative overflow-hidden" aria-hidden="true">
                        <div className="absolute inset-y-0 left-0 bg-black" style={{ width: `${Math.min(100, (products.length / Math.max(totalCount, 1)) * 100)}%` }} />
                      </div>
                      {hasMore && (
                        <Button
                          onClick={loadMore}
                          disabled={loadingMore}
                          className="h-12 px-10 bg-black text-white border border-black hover:bg-white hover:text-black rounded-none text-sm tracking-[0.025rem] font-medium transition-colors duration-300"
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
                    className="h-12 px-8 bg-black text-white border border-black hover:bg-white hover:text-black rounded-none text-sm tracking-[0.025rem] font-medium transition-colors duration-300 group"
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
        <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-md bg-white border border-black/10 rounded-none p-6 md:p-8 text-black">
          {selectedWaitlistProduct?.image_url && (
            <Image src={selectedWaitlistProduct.image_url} alt={selectedWaitlistProduct.name} width={360} height={280}
              className="h-[27dvh] w-full object-contain" />
          )}
          <DialogHeader className="text-left space-y-2">
            <div className="inline-flex items-center gap-2 text-[10px] uppercase tracking-widest font-bold text-[#735831]">
              <Sparkles className="w-3.5 h-3.5" />
              Lanzamiento Exclusivo Carteras
            </div>
            <DialogTitle className="text-xl font-serif font-light text-black">
              {selectedWaitlistProduct?.name}
            </DialogTitle>
            <DialogDescription className="text-xs text-black/60 font-light">
              Imagen de referencia. Te avisaremos por correo cuando la pieza esté disponible.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleWaitlistSubmit} className="space-y-4 pt-4">
            <div>
              <label htmlFor="waitlist-email" className="text-[10px] uppercase tracking-widest font-bold text-black/60 block mb-2">
                Correo Electrónico
              </label>
              <Input
                id="waitlist-email"
                autoComplete="email"
                type="email"
                placeholder="tu@email.com"
                value={waitlistEmail}
                onChange={(e) => setWaitlistEmail(e.target.value)}
                className="rounded-none border-black/20 focus-visible:ring-0 focus-visible:border-black text-sm h-11"
                required
              />
            </div>

            <div className="pt-2 flex flex-col-reverse sm:flex-row justify-end gap-3">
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
