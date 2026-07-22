"use client";

import { useState, useEffect, useMemo, useCallback, useRef } from "react";
import { motion } from "framer-motion";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, useGSAP);
}
import { createClient } from "@/lib/supabase/client";
import type { Product, Category } from "@/lib/types";
import { fallbackCategories } from "@/lib/constants";
import ProductCard from "@/features/products/product-card";
import { CategoryBanner } from "@/features/brand/category-banner";
import { Header } from "@/components/layout/header";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import {
  Search,
  Loader2,
  Settings2,
  X,
  ArrowRight,
  ArrowDownUp,
  Check,
} from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useSearchParams } from "next/navigation";
import { useStudioConfig } from "@/features/studio/components/shell/studio-preview-provider";

interface TiendaContentProps {
  initialProducts: Product[]
  initialCategories: Category[]
  defaultCategory?: string
}

export function TiendaContent({
  initialProducts,
  initialCategories,
  defaultCategory,
}: TiendaContentProps) {
  const searchParams = useSearchParams();
  
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [categories, setCategories] = useState<Category[]>(initialCategories.length > 0 ? initialCategories : fallbackCategories);
  const [loading, setLoading] = useState(initialProducts.length === 0);
  const [totalCount, setTotalCount] = useState(initialProducts.length);
  const containerRef = useRef<HTMLDivElement>(null);

  // Initialize state from URL params or defaultCategory
  const [searchTerm, setSearchTerm] = useState(
    searchParams.get("search") || "",
  );
  const [localSearchTerm, setLocalSearchTerm] = useState(searchTerm);
  const [category, setCategory] = useState(
    searchParams.get("category") || defaultCategory || "todos",
  );

  // Calculate max price from initial products
  const defaultMaxPrice = useMemo(() => {
    if (initialProducts.length === 0) return 200;
    return Math.max(...initialProducts.map(p => Number(p.price)), 200);
  }, [initialProducts]);

  const [priceRange, setPriceRange] = useState([0, defaultMaxPrice]);
  const [maxPrice, setMaxPrice] = useState(defaultMaxPrice);
  const [sortOrder, setSortOrder] = useState("featured");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [sortOpen, setSortOpen] = useState(false);
  const [maxPriceLoaded, setMaxPriceLoaded] = useState(false);
  const [loadError, setLoadError] = useState(false);

  const isFirstLoad = useRef(true);

  // Debounce search term
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearchTerm(localSearchTerm);
    }, 400);
    return () => clearTimeout(timer);
  }, [localSearchTerm]);

  const supabase = useMemo(() => createClient(), []);

  // Sync when searchParams change (if navigated via internal links)
  useEffect(() => {
    const catParam = searchParams.get("category");
    if (catParam) {
      setCategory(catParam);
    }
  }, [searchParams]);

  // Load categories and dynamic maxPrice
  const loadCategories = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from("categories")
        .select("*")
        .in("slug", [
          "aretes",
          "collares",
          "pulseras",
          "carteras",
          "resplandor-estival",
          "elegancia-nocturna",
          "geometria-del-lujo",
          "coleccion-estelar",
          "edicion-limitada",
        ])
        .order("name");

      if (error) throw error;

      const dbCategories: Category[] = (data as unknown as Category[]) || [];
      if (dbCategories.length > 0) {
        setCategories(dbCategories);
      }

      // Load max price for the slider (one-time)
      if (!maxPriceLoaded) {
        const { data: priceData } = await supabase
          .from("products")
          .select("price")
          .order("price", { ascending: false })
          .limit(1)
          .single();

        if (priceData) {
          const max = Math.ceil(priceData.price);
          setMaxPrice(max);
          setPriceRange([0, max]);
        }
        setMaxPriceLoaded(true);
      }
    } catch (err) {
      console.error("[TIENDA] Error loading categories:", err);
      setMaxPriceLoaded(true); // Unblock product loading even on error
    }
  }, [supabase, maxPriceLoaded]);

  // Load products dynamically on filter changes
  const loadProducts = useCallback(async () => {
    setLoading(true);
    setLoadError(false);

    try {
      let query = supabase
        .from("products")
        .select("*, category:categories!products_category_id_fkey(*)", { count: "exact" });

      if (searchTerm) {
        query = query.or(
          `name.ilike.%${searchTerm}%,description.ilike.%${searchTerm}%`,
        );
      }

      if (category !== "todos") {
        const matchedCat = categories.find(
          (c) => c.slug === category || c.id === category,
        );
        if (matchedCat) {
          if (["aretes", "collares", "pulseras", "carteras"].includes(matchedCat.slug)) {
            query = query.eq("category_id", matchedCat.id);
          } else {
            query = query.eq("collection_id", matchedCat.id);
          }
        }
      }

      if (maxPriceLoaded) {
        query = query.gte("price", priceRange[0]).lte("price", priceRange[1]);
      }

      switch (sortOrder) {
        case "price-asc":
          query = query.order("price", { ascending: true });
          break;
        case "price-desc":
          query = query.order("price", { ascending: false });
          break;
        case "name-asc":
          query = query.order("name", { ascending: true });
          break;
        case "name-desc":
          query = query.order("name", { ascending: false });
          break;
        case "newest":
          query = query.order("created_at", { ascending: false });
          break;
        default:
          query = query
            .order("featured", { ascending: false })
            .order("created_at", { ascending: false });
          break;
      }

      const { data, count, error } = await query;
      if (error) throw error;

      setProducts((data as unknown as Product[]) || []);
      setTotalCount(count || 0);
    } catch (err) {
      console.error("[TIENDA] Error loading products:", err);
      setLoadError(true);
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }, [supabase, searchTerm, category, sortOrder, maxPriceLoaded, priceRange, categories]);

  // Effects
  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  useEffect(() => {
    if (maxPriceLoaded) {
      // Skip duplicate initial load if page was pre-populated by ISR server-side
      if (isFirstLoad.current) {
        isFirstLoad.current = false;
        return;
      }
      loadProducts();
    }
  }, [loadProducts, maxPriceLoaded]);

  // Debounce price range changes
  useEffect(() => {
    if (!maxPriceLoaded) return;
    const timer = setTimeout(() => {
      // Skip duplicate initial load on mount
      if (isFirstLoad.current) {
        return;
      }
      loadProducts();
    }, 300);
    return () => clearTimeout(timer);
  }, [priceRange]); // eslint-disable-line react-hooks/exhaustive-deps

  const activeCategory = useMemo(() => {
    if (category === "todos") return null;
    return categories.find((c) => c.slug === category || c.id === category);
  }, [category, categories]);

  const pageTitle = activeCategory
    ? activeCategory.name
    : category !== "todos"
    ? category.charAt(0).toUpperCase() + category.slice(1)
    : "Tienda";
  const pageDescription =
    activeCategory?.description ||
    "Explora nuestra cuidada selección de joyería artesanal. Cada pieza es diseñada para realzar tu estilo con elegancia discreta.";

  const { config: studioConfig } = useStudioConfig();
  const motionConfig = studioConfig.motion;

  useGSAP(() => {
    if (products.length > 0) {
      if (!motionConfig.enabled) {
        gsap.set(".product-card-gsap", { opacity: 1, clipPath: "inset(0% 0% 0% 0%)" });
        return;
      }

      gsap.fromTo(
        ".product-card-gsap",
        { opacity: 0, clipPath: "inset(15% 0 0 0)" },
        {
          opacity: 1,
          clipPath: "inset(0% 0% 0% 0%)",
          duration: motionConfig.defaultDuration,
          stagger: motionConfig.staggerDelay,
          ease: "power4.out",
          scrollTrigger: motionConfig.scrollTrigger ? {
            trigger: ".products-grid-gsap",
            start: "top 85%",
          } : undefined
        }
      );
    }
  }, { dependencies: [products, motionConfig], scope: containerRef });

  const resetFilters = () => {
    setCategory("todos");
    setPriceRange([0, maxPrice]);
    setSortOrder("featured");
    setLocalSearchTerm("");
    setSearchTerm("");
  };

  return (
    <div ref={containerRef} className="min-h-screen flex flex-col bg-[#f2efe9]">
      <Header variant="transparent" />
      <main className="flex-1">
        <CategoryBanner
          title={pageTitle}
          description={pageDescription}
          breadcrumbCategory="Tienda"
        />
        <div className="container mx-auto px-1 md:px-4 pt-2 pb-12 lg:pt-2 lg:pb-16 max-w-[1600px]">
          {loading ? (
            <div className="flex flex-col justify-center items-center py-32 opacity-50">
              <Loader2
                className="h-8 w-8 animate-spin text-black mb-4"
                strokeWidth={1}
              />
              <span className="text-xs uppercase tracking-widest font-medium text-black">
                Cargando Colección...
              </span>
            </div>
          ) : loadError ? (
            <div className="flex flex-col items-center justify-center py-24 text-center">
              <div className="w-16 h-16 rounded-full bg-red-50 flex items-center justify-center mb-6">
                <X className="w-6 h-6 text-red-400" strokeWidth={1} />
              </div>
              <h3 className="text-2xl font-serif font-light mb-2">Error al cargar productos</h3>
              <p className="text-black/50 font-light max-w-md mb-8">
                No pudimos conectarnos. Por favor verifica tu conexión e inténtalo de nuevo.
              </p>
              <Button
                onClick={() => loadProducts()}
                className="h-12 px-8 bg-black text-white border border-black hover:bg-white hover:text-black rounded-none uppercase tracking-widest text-[10px] font-medium transition-all duration-300"
              >
                Intentar de nuevo
              </Button>
            </div>
          ) : (
            <div className="w-full">
              <div className="flex flex-col w-full min-w-0">
                {/* Filters Toolbar */}
                <div className="flex flex-row justify-between items-center mb-0 pb-0">
                  <div className="text-[13px] md:text-sm font-medium text-black whitespace-nowrap">
                    {totalCount} resultados
                  </div>

                  <div className="flex items-center gap-2 md:gap-3">
                    <Sheet open={filtersOpen} onOpenChange={setFiltersOpen}>
                      <SheetTrigger asChild>
                        <Button
                          variant="outline"
                          className="h-12 md:h-[52px] px-6 md:px-10 rounded-full border border-black/20 hover:bg-[#f2efe9] bg-white text-black font-medium gap-2 md:gap-3 text-sm md:text-[17px] shadow-none transition-all duration-300"
                        >
                          <Settings2
                            className="h-4.5 w-4.5 md:h-5 md:w-5"
                            strokeWidth={1.5}
                          />
                          Filtros
                        </Button>
                      </SheetTrigger>
                      <SheetContent
                        side="left"
                        className="w-[300px] sm:w-[400px] border-r-0 bg-white p-8"
                      >
                        <SheetHeader className="mb-8 text-left">
                          <SheetTitle className="font-serif text-3xl font-light">
                            Filtros
                          </SheetTitle>
                        </SheetHeader>
                        <FiltersContent
                          searchTerm={localSearchTerm}
                          setSearchTerm={setLocalSearchTerm}
                          category={category}
                          setCategory={setCategory}
                          categories={categories}
                          priceRange={priceRange}
                          setPriceRange={setPriceRange}
                          maxPrice={maxPrice}
                          resetFilters={resetFilters}
                        />
                      </SheetContent>
                    </Sheet>

                    <Sheet open={sortOpen} onOpenChange={setSortOpen}>
                      <SheetTrigger asChild>
                        <Button
                          variant="outline"
                          className="h-12 md:h-[52px] px-8 md:px-10 rounded-full border border-black/20 hover:bg-[#f2efe9] bg-white text-black font-medium gap-2 md:gap-3 text-sm md:text-[17px] shadow-none transition-all duration-300"
                        >
                          <ArrowDownUp className="h-4.5 w-4.5 md:h-5 md:w-5" strokeWidth={1.5} />
                          Ordenar
                        </Button>
                      </SheetTrigger>
                      <SheetContent
                        side="right"
                        className="w-[300px] sm:w-[400px] border-l-0 bg-white p-8"
                      >
                        <SheetHeader className="mb-8 text-left">
                          <SheetTitle className="font-serif text-3xl font-light">
                            Ordenar
                          </SheetTitle>
                        </SheetHeader>
                        <div className="flex flex-col gap-4">
                          {[
                            { value: "featured", label: "Relevancia" },
                            { value: "newest", label: "Novedades" },
                            { value: "price-asc", label: "Precio (ascendente)" },
                            { value: "price-desc", label: "Precio (decreciente)" },
                          ].map((option) => (
                            <button
                              key={option.value}
                              onClick={() => {
                                setSortOrder(option.value);
                                setSortOpen(false);
                              }}
                              className="flex items-center justify-between text-left py-3 text-sm font-normal text-black/80 hover:text-black transition-colors"
                            >
                              <span>{option.label}</span>
                              {sortOrder === option.value && (
                                <Check className="h-4 w-4 text-black" strokeWidth={1.5} />
                              )}
                            </button>
                          ))}
                        </div>
                      </SheetContent>
                    </Sheet>
                  </div>
                </div>

                {/* Product Grid */}
                {products.length > 0 ? (
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6 lg:gap-8 products-grid-gsap">
                    {products.map((product, index) => (
                      <div key={product.id}>
                        <ProductCard product={product} index={index} />
                      </div>
                    ))}
                  </div>
                ) : (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex flex-col items-center justify-center py-24 text-center border border-black/5 bg-white p-8"
                  >
                    <div className="w-16 h-16 rounded-full bg-black/5 flex items-center justify-center mb-6">
                      <Search
                        className="w-6 h-6 text-black/40"
                        strokeWidth={1}
                      />
                    </div>
                    <h3 className="text-2xl font-serif font-light mb-2">
                      Ninguna pieza encontrada
                    </h3>
                    <p className="text-black/50 font-light max-w-md mb-8">
                      Intenta ajustar tus filtros de búsqueda o explora otras
                      categorías para encontrar lo que buscas.
                    </p>
                    <Button
                      onClick={resetFilters}
                      className="h-12 px-8 bg-black text-white border border-black hover:bg-white hover:text-black rounded-none uppercase tracking-widest text-[10px] font-medium transition-all duration-300 group"
                    >
                      Ver la colección completa
                      <ArrowRight className="w-4 h-4 ml-2 opacity-0 -mr-6 group-hover:opacity-100 group-hover:mr-0 transition-all duration-300" />
                    </Button>
                  </motion.div>
                )}
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

function FiltersContent({
  searchTerm,
  setSearchTerm,
  category,
  setCategory,
  categories,
  priceRange,
  setPriceRange,
  maxPrice,
  resetFilters,
}: {
  searchTerm: string;
  setSearchTerm: (val: string) => void;
  category: string;
  setCategory: (val: string) => void;
  categories: Category[];
  priceRange: number[];
  setPriceRange: (val: number[]) => void;
  maxPrice: number;
  resetFilters: () => void;
}) {
  const baseCategories = categories.filter((c) =>
    ["aretes", "collares", "pulseras", "carteras"].includes(c.slug),
  );
  const collections = categories.filter(
    (c) => !["aretes", "collares", "pulseras", "carteras"].includes(c.slug),
  );

  return (
    <div className="space-y-10">
      <div className="space-y-4">
        <h3 className="font-serif text-lg font-light text-black">Buscar</h3>
        <div className="relative">
          <input
            type="text"
            placeholder="Buscar piezas..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full text-base font-normal border-0 border-b border-black/30 rounded-none px-0 py-2 bg-white text-black placeholder:text-black/30 focus:outline-none focus:border-black transition-colors"
          />
          <Search className="absolute right-0 top-1/2 -translate-y-1/2 h-4 w-4 text-black" />
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="font-serif text-lg font-light text-black">Categoría</h3>
        <div className="flex flex-col gap-3">
          <button
            onClick={() => setCategory("todos")}
            className={`text-left text-sm font-normal transition-colors ${category === "todos" ? "text-black font-semibold" : "text-black/80 hover:text-black"}`}
          >
            Todas las piezas
          </button>
          {baseCategories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setCategory(cat.slug || cat.id)}
              className={`text-left text-sm font-normal transition-colors ${category === cat.slug || category === cat.id ? "text-black font-semibold" : "text-black/80 hover:text-black"}`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="font-serif text-lg font-light text-black">Colecciones Especiales</h3>
        <div className="flex flex-col gap-3">
          {collections.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setCategory(cat.slug || cat.id)}
              className={`text-left text-sm font-normal transition-colors ${category === cat.slug || category === cat.id ? "text-black font-semibold" : "text-black/80 hover:text-black"}`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-6">
        <h3 className="font-serif text-lg font-light text-black">
          Rango de Precios
        </h3>
        <Slider
          min={0}
          max={maxPrice}
          step={1}
          value={priceRange}
          onValueChange={setPriceRange}
          className="w-full"
        />
        <div className="flex justify-between text-[11px] font-semibold tracking-widest text-black/80">
          <span>{formatPrice(priceRange[0])}</span>
          <span>{formatPrice(priceRange[1])}</span>
        </div>
      </div>

      {(category !== "todos" ||
        searchTerm !== "" ||
        priceRange[0] !== 0 ||
        priceRange[1] !== maxPrice) && (
          <Button
            className="w-full h-12 bg-black text-white border border-black hover:bg-white hover:text-black rounded-none uppercase tracking-widest text-[10px] font-medium transition-all duration-300"
            onClick={resetFilters}
          >
            Limpiar Filtros
          </Button>
        )}
    </div>
  );
}
