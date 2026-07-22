"use client";

import { useState } from "react";
import Link from "next/link";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { CategoryBanner } from "@/features/brand/category-banner";
import ProductCard from "@/features/products/product-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Search, Sparkles, Bell, Check, ArrowDownUp } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { Product } from "@/lib/types";

// Upcoming Handbag Mock Products matching Nezus Product schema
const upcomingCarterasProducts: (Product & { releaseDate: string })[] = [
  {
    id: "cartera-1",
    name: "Cartera Tote Monograma Nezus",
    slug: "cartera-tote-monograma-nezus",
    short_description: "Piel Vacuna & Herrajes Bañados en Oro 18K",
    description: "Espaciosa, elegante y confeccionada a mano por nuestros maestros artesanos. Perfecta para llevar el lujo cotidiano.",
    price: 480,
    compare_at_price: 550,
    image_url: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?q=80&w=1000&auto=format&fit=crop",
    lifestyle_image_url: "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?q=80&w=1000&auto=format&fit=crop",
    in_stock: true,
    stock_quantity: 10,
    low_stock_threshold: 2,
    featured: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    releaseDate: "Septiembre 2026",
  },
  {
    id: "cartera-2",
    name: "Mini Clutch Cristal Octagon",
    slug: "mini-clutch-cristal-octagon",
    short_description: "Seda Rígida & Incrustaciones de Cristal Fino",
    description: "Inspirada en la geometría sagrada del octágono. Diseñada para eventos nocturnos de alta costura.",
    price: 350,
    image_url: "https://images.unsplash.com/photo-1566150905458-1bf1fc113f0d?q=80&w=1000&auto=format&fit=crop",
    lifestyle_image_url: "https://images.unsplash.com/photo-1598532163257-ae3c6b2524b6?q=80&w=1000&auto=format&fit=crop",
    in_stock: true,
    stock_quantity: 10,
    low_stock_threshold: 2,
    featured: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    releaseDate: "Septiembre 2026",
  },
  {
    id: "cartera-3",
    name: "Crossbody Cuero Artesanal",
    slug: "crossbody-cuero-artesanal",
    short_description: "Piel Grabada con Textura Atelier",
    description: "Bandolera versátil con correa ajustable y compartimentos optimizados. La síntesis perfecta de practicidad y distinción.",
    price: 390,
    compare_at_price: 420,
    image_url: "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?q=80&w=1000&auto=format&fit=crop",
    lifestyle_image_url: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?q=80&w=1000&auto=format&fit=crop",
    in_stock: true,
    stock_quantity: 10,
    low_stock_threshold: 2,
    featured: false,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    releaseDate: "Octubre 2026",
  },
  {
    id: "cartera-4",
    name: "Bolso Satchel Lujo Silencioso",
    slug: "bolso-satchel-lujo-silencioso",
    short_description: "Piel Lisa Italiana & Cierre Magnético",
    description: "Líneas puras, estructurada y sin estridencias. Transmite una elegancia atemporal y táctil.",
    price: 520,
    image_url: "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?q=80&w=1000&auto=format&fit=crop",
    lifestyle_image_url: "https://images.unsplash.com/photo-1566150905458-1bf1fc113f0d?q=80&w=1000&auto=format&fit=crop",
    in_stock: true,
    stock_quantity: 10,
    low_stock_threshold: 2,
    featured: false,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    releaseDate: "Octubre 2026",
  },
  {
    id: "cartera-5",
    name: "Cartera de Mano Perlas & Seda",
    slug: "cartera-de-mano-perlas-seda",
    short_description: "Asa Trenzada con Perlas Cultivadas",
    description: "Una joya en forma de bolso. Cada asa es engarzada individualmente combinando la joyería con la marroquinería de lujo.",
    price: 420,
    image_url: "https://images.unsplash.com/photo-1598532163257-ae3c6b2524b6?q=80&w=1000&auto=format&fit=crop",
    lifestyle_image_url: "https://images.unsplash.com/photo-1575032617751-6dface0060fe?q=80&w=1000&auto=format&fit=crop",
    in_stock: true,
    stock_quantity: 10,
    low_stock_threshold: 2,
    featured: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    releaseDate: "Noviembre 2026",
  },
  {
    id: "cartera-6",
    name: "Bolsito Baguette Elegancia Dorada",
    slug: "bolsito-baguette-elegancia-dorada",
    short_description: "Diseño Estilo 90s & Cadena Bañada en Oro",
    description: "Compacto y sofisticado para llevar al hombro. Diseñado para acompañar tus siluetas más elegantes.",
    price: 310,
    image_url: "https://images.unsplash.com/photo-1575032617751-6dface0060fe?q=80&w=1000&auto=format&fit=crop",
    lifestyle_image_url: "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?q=80&w=1000&auto=format&fit=crop",
    in_stock: true,
    stock_quantity: 10,
    low_stock_threshold: 2,
    featured: false,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    releaseDate: "Noviembre 2026",
  },
];

export default function CarterasPage() {
  const { toast } = useToast();
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [subscribedIds, setSubscribedIds] = useState<string[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortOrder, setSortOrder] = useState("featured");

  const filteredProducts = upcomingCarterasProducts.filter((p) =>
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (p.short_description && p.short_description.toLowerCase().includes(searchTerm.toLowerCase()))
  ).sort((a, b) => {
    if (sortOrder === "price-asc") return a.price - b.price;
    if (sortOrder === "price-desc") return b.price - a.price;
    if (sortOrder === "name-asc") return a.name.localeCompare(b.name);
    return 0;
  });

  const handleNotifySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes("@")) {
      toast({
        title: "Correo no válido",
        description: "Ingresa una dirección de correo válida.",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);
    setTimeout(() => {
      if (selectedProduct) {
        setSubscribedIds((prev) => [...prev, selectedProduct.id]);
      }
      setIsSubmitting(false);
      setSelectedProduct(null);
      setEmail("");
      toast({
        title: "¡Lista VIP Confirmada!",
        description: "Te notificaremos en exclusiva 24 horas antes del lanzamiento público.",
      });
    }, 800);
  };

  return (
    <main className="min-h-screen bg-[#faf8f5] selection:bg-[#B59D7C]/20 text-black">
      <Header variant="solid" />

      {/* Category Banner identical to Aretes, Collares, Pulseras */}
      <CategoryBanner
        title="Carteras"
        description="Descubre nuestra primera edición de carteras y bolsos de mano de autor. Confección artesanal en piel, líneas arquitectónicas y acabados de alta joyería."
        breadcrumbCategory="Tienda"
      />

      {/* Storefront Layout Container identical to Tienda / Store pages */}
      <section className="py-12 md:py-16">
        <div className="container mx-auto px-4 max-w-365px w-full">

          {/* Category Filter Pills identical to TiendaContent */}
          <div className="mb-10 flex items-center justify-start gap-4 overflow-x-auto pb-4 border-b border-black/10 scrollbar-none">
            <Link
              href="/tienda"
              className="px-6 py-2.5 text-xs uppercase tracking-widest font-bold border border-black/10 text-black/60 hover:text-black hover:border-black transition-all whitespace-nowrap"
            >
              Todos
            </Link>
            <Link
              href="/tienda?category=aretes"
              className="px-6 py-2.5 text-xs uppercase tracking-widest font-bold border border-black/10 text-black/60 hover:text-black hover:border-black transition-all whitespace-nowrap"
            >
              Aretes
            </Link>
            <Link
              href="/tienda?category=collares"
              className="px-6 py-2.5 text-xs uppercase tracking-widest font-bold border border-black/10 text-black/60 hover:text-black hover:border-black transition-all whitespace-nowrap"
            >
              Collares
            </Link>
            <Link
              href="/tienda?category=pulseras"
              className="px-6 py-2.5 text-xs uppercase tracking-widest font-bold border border-black/10 text-black/60 hover:text-black hover:border-black transition-all whitespace-nowrap"
            >
              Pulseras
            </Link>
            <span className="px-6 py-2.5 text-xs uppercase tracking-widest font-bold bg-black text-white whitespace-nowrap">
              Carteras (Próximamente)
            </span>
          </div>

          {/* Filter & Search Bar identical to TiendaContent */}
          <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 mb-8">
            <div className="relative flex-1 max-w-md">
              <Input
                type="text"
                placeholder="Buscar en carteras..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 h-11 bg-white border-black/10 rounded-none text-xs tracking-wider uppercase font-medium focus-visible:ring-0 focus-visible:border-black"
              />
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-black/40" />
            </div>

            <div className="flex items-center gap-4">
              <span className="text-xs uppercase tracking-widest font-bold text-black/60">
                {filteredProducts.length} Piezas Próximamente
              </span>

              <Select value={sortOrder} onValueChange={setSortOrder}>
                <SelectTrigger className="w-[180px] h-11 bg-white border-black/10 rounded-none text-xs uppercase tracking-widest font-bold focus:ring-0 focus:border-black">
                  <div className="flex items-center gap-2">
                    <ArrowDownUp className="w-3.5 h-3.5 text-black/50" />
                    <SelectValue placeholder="Ordenar por" />
                  </div>
                </SelectTrigger>
                <SelectContent className="bg-white border-black/10 rounded-none text-xs uppercase tracking-widest">
                  <SelectItem value="featured">Destacados</SelectItem>
                  <SelectItem value="price-asc">Precio: Menor a Mayor</SelectItem>
                  <SelectItem value="price-desc">Precio: Mayor a Menor</SelectItem>
                  <SelectItem value="name-asc">Nombre: A - Z</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Grid of Product Cards identical to Store Grid */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6 lg:gap-8">
            {filteredProducts.map((product, index) => {
              const isSubscribed = subscribedIds.includes(product.id);

              return (
                <ProductCard
                  key={product.id}
                  product={product}
                  index={index}
                  badge="Próximamente"
                  customButtonText={isSubscribed ? "Avisado" : "AVÍSAME AL LANZAR"}
                  onCustomClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setSelectedProduct(product);
                  }}
                />
              );
            })}
          </div>
        </div>
      </section>

      {/* Waitlist Modal */}
      <Dialog open={!!selectedProduct} onOpenChange={(open) => !open && setSelectedProduct(null)}>
        <DialogContent className="sm:max-w-md bg-white border border-black/10 rounded-none p-6 md:p-8 text-black">
          <DialogHeader className="text-left space-y-2">
            <div className="inline-flex items-center gap-2 text-[10px] uppercase tracking-widest font-bold text-[#B59D7C]">
              <Sparkles className="w-3.5 h-3.5" />
              Lanzamiento Exclusivo Carteras
            </div>
            <DialogTitle className="text-xl font-serif font-light text-black">
              {selectedProduct?.name}
            </DialogTitle>
            <DialogDescription className="text-xs text-black/60 font-light">
              Regístrate para recibir acceso prioritario y aviso directo cuando esta pieza esté disponible.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleNotifySubmit} className="space-y-4 pt-4">
            <div>
              <label className="text-[10px] uppercase tracking-widest font-bold text-black/60 block mb-2">
                Correo Electrónico
              </label>
              <Input
                type="email"
                placeholder="tu@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="rounded-none border-black/20 focus-visible:ring-0 focus-visible:border-black text-sm h-11"
                required
              />
            </div>

            <div className="pt-2 flex items-center justify-end gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => setSelectedProduct(null)}
                className="rounded-none border-black/20 text-xs uppercase tracking-widest h-10 px-4"
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                disabled={isSubmitting}
                className="rounded-none bg-black text-white hover:bg-black/80 text-xs uppercase tracking-widest h-10 px-6"
              >
                {isSubmitting ? "Registrando..." : "Confirmar Aviso"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <Footer />
    </main>
  );
}
