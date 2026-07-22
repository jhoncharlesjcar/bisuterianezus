"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Sparkles, Bell, ArrowRight, ShieldCheck, Heart, Lock, Check } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface UpcomingBag {
  id: string;
  name: string;
  subtitle: string;
  description: string;
  estimatedPrice: string;
  image: string;
  tag: string;
  releaseDate: string;
}

const upcomingBags: UpcomingBag[] = [
  {
    id: "bag-1",
    name: "Cartera Tote Monograma Nezus",
    subtitle: "Piel Vacuna & Herrajes Bañados en Oro 18K",
    description: "Espaciosa, elegante y confeccionada a mano por nuestros maestros artesanos. Perfecta para llevar el lujo cotidiano.",
    estimatedPrice: "S/480.00",
    image: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?q=80&w=1000&auto=format&fit=crop",
    tag: "Edición Limitada",
    releaseDate: "Septiembre 2026",
  },
  {
    id: "bag-2",
    name: "Mini Clutch Cristal Octagon",
    subtitle: "Seda Rígida & Incrustaciones de Cristal Fino",
    description: "Inspirada en la geometría sagrada del octágono. Diseñada para eventos nocturnos de alta costura.",
    estimatedPrice: "S/350.00",
    image: "https://images.unsplash.com/photo-1566150905458-1bf1fc113f0d?q=80&w=1000&auto=format&fit=crop",
    tag: "Colección Gala",
    releaseDate: "Septiembre 2026",
  },
  {
    id: "bag-3",
    name: "Crossbody Cuero Artesanal",
    subtitle: "Piel Grabada con Textura Atelier",
    description: "Bandolera versátil con correa ajustable y compartimentos optimizados. La síntesis perfecta de practicidad y distinción.",
    estimatedPrice: "S/390.00",
    image: "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?q=80&w=1000&auto=format&fit=crop",
    tag: "Atelier Classic",
    releaseDate: "Octubre 2026",
  },
  {
    id: "bag-4",
    name: "Bolso Satchel Lujo Silencioso",
    subtitle: "Piel Lisa Italiana & Cierre Magnético",
    description: "Líneas puras, estructurada y sin estridencias. Transmite una elegancia atemporal y táctil.",
    estimatedPrice: "S/520.00",
    image: "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?q=80&w=1000&auto=format&fit=crop",
    tag: "Exclusivo Atelier",
    releaseDate: "Octubre 2026",
  },
  {
    id: "bag-5",
    name: "Cartera de Mano Perlas & Seda",
    subtitle: "Asa Trenzada con Perlas Cultivadas",
    description: "Una joya en forma de bolso. Cada asa es engarzada individualmente combinando la joyería con la marroquinería de lujo.",
    estimatedPrice: "S/420.00",
    image: "https://images.unsplash.com/photo-1598532163257-ae3c6b2524b6?q=80&w=1000&auto=format&fit=crop",
    tag: "Edición Joya",
    releaseDate: "Noviembre 2026",
  },
  {
    id: "bag-6",
    name: "Bolsito Baguette Elegancia Dorada",
    subtitle: "Diseño Estilo 90s & Cadena Bañada en Oro",
    description: "Compacto y sofisticado para llevar al hombro. Diseñado para acompañar tus siluetas más elegantes.",
    estimatedPrice: "S/310.00",
    image: "https://images.unsplash.com/photo-1575032617751-6dface0060fe?q=80&w=1000&auto=format&fit=crop",
    tag: "Lanzamiento Otoño",
    releaseDate: "Noviembre 2026",
  },
];

export default function CarterasPage() {
  const { toast } = useToast();
  const [selectedBag, setSelectedBag] = useState<UpcomingBag | null>(null);
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [subscribedIds, setSubscribedIds] = useState<string[]>([]);

  const handleNotifySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes("@")) {
      toast({
        title: "Correo no válido",
        description: "Por favor ingresa un correo electrónico válido para recibir el aviso.",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);
    setTimeout(() => {
      if (selectedBag) {
        setSubscribedIds((prev) => [...prev, selectedBag.id]);
      }
      setIsSubmitting(false);
      setSelectedBag(null);
      setEmail("");
      toast({
        title: "¡Suscripción confirmada!",
        description: "Te notificaremos por correo y WhatsApp con acceso prioritario 24 horas antes del lanzamiento público.",
      });
    }, 800);
  };

  return (
    <main className="min-h-screen bg-[#FAFAFA] selection:bg-[#B59D7C]/20 text-black">
      <Header variant="solid" />

      {/* Hero Section con Padding-top para respetar el Header Fijo */}
      <div className="pt-52 lg:pt-[240px] pb-16 border-b border-black/5 bg-white">
        <div className="container mx-auto px-4 max-w-7xl">
          {/* Breadcrumb */}
          <nav className="mb-6 text-[10px] tracking-widest uppercase text-black/50 flex items-center gap-2">
            <Link href="/" className="hover:text-black transition-colors">Inicio</Link>
            <span>/</span>
            <Link href="/tienda" className="hover:text-black transition-colors">Tienda</Link>
            <span>/</span>
            <span className="text-black font-medium">Carteras</span>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 bg-[#FFF4F5] border border-[#FCE4E7] px-3.5 py-1.5 rounded-full text-black">
                <Sparkles className="w-3.5 h-3.5 text-[#B59D7C]" />
                <span className="text-[11px] font-medium tracking-[0.2em] uppercase">
                  Próximamente — Colección de Autor
                </span>
              </div>

              <h1 className="text-4xl md:text-5xl lg:text-6xl font-serif font-light leading-[1.15] text-black tracking-tight">
                Carteras & Atelier <br />
                <span className="italic font-normal">Lujo Silencioso en Piel</span>
              </h1>

              <p className="text-black/70 text-base md:text-lg font-light leading-relaxed max-w-2xl">
                Estamos perfeccionando nuestra primera línea exclusiva de carteras artesanales. 
                Cada pieza es concebida con pieles seleccionadas, herrajes de joyería y acabados hechos 100% a mano.
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-6 text-xs text-black/60 font-light">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-black/40" />
                  <span>Producción Limitada</span>
                </div>
                <div className="flex items-center gap-2">
                  <Lock className="w-4 h-4 text-black/40" />
                  <span>Acceso Anticipado VIP</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 relative">
              <div className="relative aspect-4/5 w-full bg-[#EAEAEA] overflow-hidden border border-black/10 shadow-2xl">
                <Image
                  src="https://images.unsplash.com/photo-1584917865442-de89df76afd3?q=80&w=1000&auto=format&fit=crop"
                  alt="Cartera Nezus Preview"
                  fill
                  className="object-cover"
                  priority
                  sizes="(max-width: 1024px) 100vw, 40vw"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent flex items-end p-8">
                  <div className="text-white space-y-1">
                    <span className="text-[9px] tracking-[0.25em] uppercase text-white/80 font-medium block">
                      Avance exclusivo
                    </span>
                    <p className="font-serif italic text-xl">Lanzamiento Privado 2026</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Grid de Productos Próximamente */}
      <section className="py-20">
        <div className="container mx-auto px-4 max-w-7xl">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 border-b border-black/10 pb-6 gap-4">
            <div>
              <span className="text-[11px] font-medium tracking-[0.25em] uppercase text-black/50 block mb-2">
                Catálogo en Preparación
              </span>
              <h2 className="text-2xl md:text-3xl font-serif font-light text-black">
                Diseños en Proceso de Confección
              </h2>
            </div>
            <p className="text-xs text-black/60 max-w-md font-light">
              Explora las siluetas que formarán parte de nuestra primera edición. Haz clic en <strong>"Avísame al lanzar"</strong> para unirte a la lista de espera exclusiva.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 md:gap-10">
            {upcomingBags.map((bag) => {
              const isSubscribed = subscribedIds.includes(bag.id);

              return (
                <div
                  key={bag.id}
                  className="group bg-white border border-black/5 overflow-hidden flex flex-col justify-between transition-all duration-500 hover:border-black/20 hover:shadow-lg"
                >
                  <div className="relative aspect-4/5 w-full bg-[#F5F5F5] overflow-hidden">
                    <Image
                      src={bag.image}
                      alt={bag.name}
                      fill
                      className="object-cover transition-transform duration-700 ease-out group-hover:scale-103"
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    />

                    {/* Insignia PRÓXIMAMENTE Prominente */}
                    <div className="absolute top-4 left-4 z-10 flex flex-col gap-1.5 items-start">
                      <span className="bg-black text-white text-[10px] font-bold tracking-[0.2em] uppercase px-3 py-1 shadow-md">
                        PRÓXIMAMENTE
                      </span>
                      <span className="bg-white/90 backdrop-blur-sm text-black text-[9px] font-medium tracking-widest uppercase px-2.5 py-0.5 border border-black/10">
                        {bag.tag}
                      </span>
                    </div>

                    {/* Badge Fecha */}
                    <div className="absolute bottom-4 right-4 z-10">
                      <span className="bg-white/95 backdrop-blur-md text-black/80 text-[10px] font-medium tracking-wider px-2.5 py-1 border border-black/10">
                        {bag.releaseDate}
                      </span>
                    </div>
                  </div>

                  <div className="p-6 flex flex-col flex-1 justify-between space-y-4">
                    <div>
                      <h3 className="text-lg font-serif font-medium text-black mb-1">
                        {bag.name}
                      </h3>
                      <p className="text-xs text-[#B59D7C] font-medium uppercase tracking-wider mb-2">
                        {bag.subtitle}
                      </p>
                      <p className="text-xs text-black/65 font-light leading-relaxed line-clamp-2">
                        {bag.description}
                      </p>
                    </div>

                    <div className="pt-4 border-t border-black/5 flex items-center justify-between">
                      <div className="flex flex-col">
                        <span className="text-[9px] uppercase tracking-widest text-black/40">Precio Estimado</span>
                        <span className="text-sm font-medium text-black">{bag.estimatedPrice}</span>
                      </div>

                      <Button
                        variant={isSubscribed ? "outline" : "default"}
                        size="sm"
                        onClick={() => setSelectedBag(bag)}
                        className={`rounded-none text-[10px] uppercase tracking-widest h-9 px-4 transition-all ${
                          isSubscribed
                            ? "border-green-600 text-green-700 bg-green-50"
                            : "bg-black text-white hover:bg-black/80"
                        }`}
                      >
                        {isSubscribed ? (
                          <span className="flex items-center gap-1.5">
                            <Check className="w-3.5 h-3.5 text-green-600" />
                            Avisado
                          </span>
                        ) : (
                          <span className="flex items-center gap-1.5">
                            <Bell className="w-3.5 h-3.5" />
                            Avísame al Lanzar
                          </span>
                        )}
                      </Button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Banner de Suscripción Privada */}
      <section className="py-16 bg-black text-white">
        <div className="container mx-auto px-4 max-w-4xl text-center space-y-6">
          <Sparkles className="w-6 h-6 text-[#B59D7C] mx-auto" />
          <h2 className="text-3xl md:text-4xl font-serif font-light">
            Sé parte del lanzamiento de Carteras Nezus
          </h2>
          <p className="text-white/70 text-sm font-light leading-relaxed max-w-xl mx-auto">
            La producción de nuestras piezas de marroquinería será limitada por lote. Únete para asegurar tu lugar en la venta privada.
          </p>
          <div className="pt-2">
            <Link
              href="/club-nezus"
              className="inline-flex items-center gap-2 bg-white text-black text-xs uppercase tracking-widest font-medium px-8 py-3.5 hover:bg-white/90 transition-all"
            >
              Unirse al Club Nezus <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Modal Interactivo: Lista de Espera */}
      <Dialog open={!!selectedBag} onOpenChange={(open) => !open && setSelectedBag(null)}>
        <DialogContent className="sm:max-w-md bg-white border border-black/10 rounded-none p-6 md:p-8 text-black">
          <DialogHeader className="text-left space-y-2">
            <div className="inline-flex items-center gap-2 text-[10px] uppercase tracking-widest font-medium text-[#B59D7C]">
              <Sparkles className="w-3.5 h-3.5" />
              Lista de Espera Prioritaria
            </div>
            <DialogTitle className="text-xl font-serif font-light text-black">
              {selectedBag?.name}
            </DialogTitle>
            <DialogDescription className="text-xs text-black/60 font-light">
              Ingresa tu correo para recibir una notificación directa cuando esta pieza esté disponible para compra.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleNotifySubmit} className="space-y-4 pt-4">
            <div>
              <label className="text-[10px] uppercase tracking-widest font-medium text-black/60 block mb-2">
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
                onClick={() => setSelectedBag(null)}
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
