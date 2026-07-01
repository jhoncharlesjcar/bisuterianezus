"use client";

import Link from "next/link";
import Image from "next/image";
import { useState, useEffect, useMemo } from "react";
import {
  Menu,
  User,
  Heart,
  Search,
  ChevronDown,
  X,
  MapPin,
  ShoppingBag,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  SiTiktok,
  SiWhatsapp,
  SiInstagram,
} from "@icons-pack/react-simple-icons";
import { CartSheet } from "@/features/cart/cart-sheet";
import { useAuth } from "@/lib/auth-context";
import { useWishlist } from "@/lib/wishlist-context";
import { useRouter, usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";
import type { Category } from "@/lib/types";
import { motion, AnimatePresence } from "framer-motion";
import { useAdmin } from "@/lib/admin-context";
import { useSiteConfig } from "@/hooks/use-site-config";
import { SearchOverlay } from "./search-overlay";

import { categoryImages, fallbackCategories } from "@/lib/constants";

const defaultMessages = [
  "Envíos gratis a todo el Perú en compras mayores a S/150",
  "Pago Seguro y Confirmaciones Directas vía WhatsApp",
  "Asesoría personalizada por WhatsApp",
];

function TopTicker({
  scrolled,
  variant = "transparent",
  onClose,
}: {
  scrolled: boolean;
  variant?: "transparent" | "solid";
  onClose?: () => void;
}) {
  const { config } = useSiteConfig();
  const [msgIndex, setMsgIndex] = useState(0);

  const messages = config?.announcement_messages?.length
    ? config.announcement_messages
    : defaultMessages;

  useEffect(() => {
    const timer = setInterval(() => {
      setMsgIndex((prev) => (prev + 1) % messages.length);
    }, 3600);
    return () => clearInterval(timer);
  }, [messages.length]);

  return (
    <div
      className={cn(
        "w-full transition-colors duration-500 z-30",
        "bg-black border-b border-white/5 py-2 relative text-white",
      )}
    >
      <div className="container mx-auto px-4 lg:px-12 max-w-7xl flex items-center justify-between">
        <div className="w-6 shrink-0 lg:block hidden" /> {/* Spacer */}
        <div className="flex-1 flex items-center justify-center text-center overflow-hidden h-12 sm:h-6 relative px-6 sm:px-8">
          <AnimatePresence>
            <motion.div
              key={msgIndex}
              initial={{ y: "-100%", opacity: 0 }}
              animate={{ y: "0%", opacity: 1 }}
              exit={{ y: "100%", opacity: 0 }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              className="absolute inset-0 flex items-center justify-center"
            >
              <p className="text-[13px] sm:text-[15px] font-bold flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 px-2 text-center leading-tight">
                <span className="max-w-[280px] sm:max-w-none block opacity-90">{messages[msgIndex]}</span>
                <Link
                  href="/tienda"
                  className="underline underline-offset-[3px] hover:text-white/80 transition-colors font-bold mt-0.5 sm:mt-0"
                >
                  Comprar ahora
                </Link>
              </p>
            </motion.div>
          </AnimatePresence>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className="text-white/60 hover:text-white transition-colors absolute right-4 lg:right-12 top-1/2 -translate-y-1/2"
            aria-label="Cerrar anuncio"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
}

export function Header({
  variant = "transparent",
  hideTicker = false,
}: {
  variant?: "transparent" | "solid";
  hideTicker?: boolean;
}) {
  const { user, profile, loading, signOut } = useAuth();
  const { isAdmin } = useAdmin();
  const { config } = useSiteConfig();
  const { itemCount: wishlistCount } = useWishlist();
  const router = useRouter();
  const pathname = usePathname();
  const [showMegaMenu, setShowMegaMenu] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [searchOpen, setSearchOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [tickerOpen, setTickerOpen] = useState(true);
  const [visible, setVisible] = useState(true);
  const [isMounted, setIsMounted] = useState(false);
  const supabase = useMemo(() => createClient(), []);

  useEffect(() => {
    setIsMounted(true);
    loadCategories();
    let lastY = window.scrollY;
    const handleScroll = () => {
      const currentY = window.scrollY;
      setScrolled(currentY > 20);
      if (currentY < 10) {
        setVisible(true);
      } else if (currentY > lastY + 5) {
        setVisible(false);
      } else if (currentY < lastY - 5) {
        setVisible(true);
      }
      lastY = currentY;
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const isSolid = scrolled || variant === "solid";
  const isTransparentBg = variant === "transparent" && !scrolled;
  const isWhiteText = isTransparentBg && pathname === "/";

  const textColor = isWhiteText ? "text-white" : "text-black";
  const textMuted = isWhiteText ? "text-white/90" : "text-black/70";
  const borderColor = isWhiteText ? "border-white/10" : "border-black/10";
  const hoverColor = isWhiteText
    ? "hover:text-[#B59D7C]"
    : "hover:text-black/60";
  const underlineColor = isWhiteText ? "bg-white" : "bg-black";

  const loadCategories = async () => {
    try {
      const res = await fetch("/api/categories");
      if (res.ok) {
        const data = await res.json();
        if (data.categories && data.categories.length > 0) {
          setCategories(data.categories);
        } else {
          setCategories(fallbackCategories);
        }
      } else {
        setCategories(fallbackCategories);
      }
    } catch (error) {
      console.error("Error loading categories:", error);
      setCategories(fallbackCategories);
    }
  };

  const handleSignOut = async () => {
    await signOut();
    router.push("/");
  };

  const handleLinkClick = () => {
    setTimeout(() => {
      setShowMegaMenu(false);
    }, 100);
  };

  return (
    <header
      className={cn(
        "fixed top-0 left-0 right-0 z-50 flex flex-col",
        isTransparentBg
          ? isWhiteText
            ? "bg-transparent text-white border-b border-transparent"
            : "bg-transparent text-black border-b border-transparent"
          : "bg-white/95 backdrop-blur-md shadow-sm border-b border-transparent",
      )}
      style={{
        transform: "translateY(0)",
        transition:
          "background-color 0.6s cubic-bezier(0.25, 0.4, 0, 1), border-color 0.6s cubic-bezier(0.25, 0.4, 0, 1), padding 0.6s cubic-bezier(0.25, 0.4, 0, 1)",
      }}
    >
      {!hideTicker && tickerOpen && (
        <TopTicker
          scrolled={scrolled}
          variant={variant}
          onClose={() => setTickerOpen(false)}
        />
      )}
      <div
        className={cn(
          "container mx-auto px-4 max-w-[1480px] transition-all duration-500",
          isWhiteText ? "py-2 lg:py-3" : "py-1 lg:py-2",
        )}
      >
        {/* DESKTOP SWAROVSKI-STYLE THREE ROW LAYOUT */}
        <div
          className={cn(
            "hidden lg:flex flex-col w-full transition-all duration-500 relative",
            scrolled ? "py-0" : "pt-0 pb-0",
          )}
        >
          {/* Row 1: Top mini-nav */}
          <div
            className={cn(
              "hidden lg:flex items-center justify-between w-full text-[14px] font-medium transition-all duration-500",
              scrolled ? "h-0 opacity-0 overflow-hidden" : "h-8 opacity-100",
              textColor,
            )}
          >
            {/* Left */}
            <div className="w-1/3 flex justify-start">
              <Link
                href="/#contacto"
                className={cn(
                  "flex items-center gap-2 transition-colors",
                  hoverColor,
                )}
              >
                <MapPin className="h-4 w-4" strokeWidth={1.5} />
                <span>Tienda</span>
              </Link>
            </div>
            {/* Center */}
            <div className="w-1/3 flex justify-center text-center relative">
              <span className="font-serif font-bold text-[15px] flex flex-col relative">
                <span>Envío estándar gratuito en pedidos</span>
                <span className="absolute top-full left-1/2 -translate-x-1/2 whitespace-nowrap font-serif font-bold text-[15px]">
                  superiores a S/150
                </span>
              </span>
            </div>
            {/* Right */}
            <div className="w-1/3 flex justify-end items-center gap-12">
              <Link
                href="/club-nezus"
                className={cn("transition-colors", hoverColor)}
              >
                Club Nezus
              </Link>
              {!isMounted || loading ? (
                <div className="w-4 h-4 bg-black/10 animate-pulse rounded-full" />
              ) : user ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button
                      className={cn(
                        "flex items-center gap-2 transition-colors",
                        hoverColor,
                      )}
                    >
                      <User className="h-4 w-4" strokeWidth={1.5} />
                      <span>Iniciar sesión</span>
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent
                    align="end"
                    className="w-56 p-2 bg-white border border-black/10 shadow-xl rounded-none text-black"
                  >
                    <div className="px-4 py-3 mb-2 border-b border-black/5">
                      <p className="text-sm font-medium truncate">
                        Iniciar sesión
                      </p>
                      <p className="text-[10px] text-black/60 truncate uppercase tracking-widest font-light">
                        {user.email}
                      </p>
                    </div>
                    <DropdownMenuItem
                      asChild
                      className="rounded-none focus:bg-black/5 cursor-pointer py-2.5"
                    >
                      <Link
                        href="/perfil"
                        className="text-xs uppercase tracking-wider font-medium"
                      >
                        Mi Perfil
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      asChild
                      className="rounded-none focus:bg-black/5 cursor-pointer py-2.5"
                    >
                      <Link
                        href="/perfil?tab=pedidos"
                        className="text-xs uppercase tracking-wider font-medium"
                      >
                        Mis Pedidos
                      </Link>
                    </DropdownMenuItem>
                    {isAdmin && (
                      <DropdownMenuItem
                        asChild
                        className="rounded-none focus:bg-black/5 cursor-pointer py-2.5"
                      >
                        <Link
                          href="/admin"
                          className="text-xs uppercase tracking-wider font-medium"
                        >
                          Panel Admin
                        </Link>
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuSeparator className="bg-black/5" />
                    <DropdownMenuItem
                      onClick={handleSignOut}
                      className="rounded-none focus:bg-black/5 cursor-pointer py-2.5 text-red-600 focus:text-red-700"
                    >
                      <span className="text-xs uppercase tracking-wider font-medium">
                        Cerrar Sesión
                      </span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <Link
                  href="/login"
                  className={cn(
                    "flex items-center gap-2 transition-colors",
                    hoverColor,
                  )}
                >
                  <User className="h-4 w-4" strokeWidth={1.5} />
                  <span>Iniciar sesión</span>
                </Link>
              )}
              <Link
                href="/perfil?tab=wishlist"
                className={cn("transition-colors relative", hoverColor)}
              >
                <Heart className="h-4 w-4" strokeWidth={1.5} />
                {wishlistCount > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 w-3.5 h-3.5 flex items-center justify-center bg-black text-white text-[8px] rounded-full">
                    {wishlistCount}
                  </span>
                )}
              </Link>
            </div>
          </div>

          {/* Row 2: Giant Logo */}
          <div
            className={cn(
              "flex justify-center items-center w-full relative z-10 transition-all duration-700 ease-in-out",
              scrolled
                ? "h-0 pointer-events-none py-0"
                : "h-[80px] md:h-[120px] py-4 md:py-6",
            )}
          >
            <Link
              href="/"
              className="flex flex-col items-center group relative z-50"
            >
              <span
                className={cn(
                  "font-serif font-thin tracking-normal leading-none transition-all duration-700 ease-in-out origin-top",
                  textColor,
                  scrolled
                    ? "opacity-0 -translate-y-8 scale-[0.6]"
                    : "opacity-100 translate-y-0 scale-100"
                )}
                style={{ fontSize: 'clamp(3rem, 8vw, 7.5rem)' }}
              >
                NEZUS
              </span>
            </Link>
          </div>

          {/* Row 3: Navigation and Icons */}
          <div className="flex justify-center items-center w-full pt-0 lg:pt-1 relative">
            {/* Scrolled Logo (Left) */}
            <div
              className={cn(
                "absolute left-0 flex items-center transition-all duration-700 ease-in-out",
                scrolled
                  ? "opacity-100 translate-y-0"
                  : "opacity-0 translate-y-4 pointer-events-none",
              )}
            >
              <Link href="/">
                <span
                  className={cn(
                    "font-serif font-thin tracking-tight text-[44px] md:text-[48px] opacity-90 transition-colors duration-700",
                    textColor,
                  )}
                >
                  NEZUS
                </span>
              </Link>
            </div>

            <nav className="flex items-center justify-center gap-6 lg:gap-8 flex-1">
              {["Inicio", "Aretes", "Collares", "Pulseras", "Carteras"].map((item) => (
                <Link
                  key={item}
                  href={
                    item === "Inicio"
                      ? "/"
                      : `/tienda?category=${item.toLowerCase()}`
                  }
                  className={cn(
                    "relative text-[18px] font-medium transition-colors group py-1",
                    textColor,
                  )}
                  style={{ fontFamily: '"ITC Novarese Pro Medium", "ITC Novarese Pro", "Novarese Pro", "ITC Novarese", "Novarese", serif' }}
                >
                  {item}
                  <span className="absolute bottom-0 left-0 w-full h-[3px] bg-current scale-x-0 group-hover:scale-x-100 transition-transform origin-left duration-300 ease-out" />
                </Link>
              ))}

              {/* Tienda with Mega Menu */}
              <div
                className="relative"
                onMouseEnter={() => setShowMegaMenu(true)}
                onMouseLeave={() => setShowMegaMenu(false)}
              >
                <button
                  className={cn(
                    "flex items-center gap-1.5 text-[18px] font-medium transition-colors py-2 group relative",
                    textColor,
                  )}
                  style={{ fontFamily: '"ITC Novarese Pro Medium", "ITC Novarese Pro", "Novarese Pro", "ITC Novarese", "Novarese", serif' }}
                >
                  Tienda
                  <ChevronDown
                    className={cn(
                      "w-3 h-3 transition-transform duration-500 opacity-50",
                      showMegaMenu && "rotate-180",
                    )}
                  />
                  <span className="absolute bottom-1 left-0 w-full h-[3px] bg-current scale-x-0 group-hover:scale-x-100 transition-transform origin-left duration-300 ease-out" />
                </button>

                <AnimatePresence>
                  {showMegaMenu && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 4, scale: 0.98 }}
                      transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
                      className="absolute top-full left-1/2 -translate-x-1/2 w-[900px] bg-white border border-black/5 shadow-2xl p-10 overflow-hidden origin-top text-black"
                    >
                      <div className="grid grid-cols-12 gap-12 relative z-10 text-left">
                        <div className="col-span-3 space-y-6">
                          <h3 className="text-xs font-medium tracking-[0.2em] uppercase text-black/70 mb-6 border-b border-black/5 pb-4">
                            Explorar
                          </h3>
                          <ul className="space-y-4">
                            {categories.filter(c => ["aretes", "collares", "pulseras", "carteras"].includes(c.slug)).map((category) => (
                              <li key={category.id}>
                                <Link
                                  href={`/tienda?category=${category.slug}`}
                                  className="text-black hover:text-black/80 transition-all flex items-center gap-3 group/item text-sm font-bold uppercase tracking-widest"
                                  onClick={handleLinkClick}
                                >
                                  {category.name}
                                </Link>
                              </li>
                            ))}
                            <li className="pt-4 mt-4 border-t border-black/5">
                              <span className="text-[10px] uppercase font-bold tracking-widest text-black/40">Colecciones</span>
                            </li>
                            {categories.filter(c => !["aretes", "collares", "pulseras", "carteras"].includes(c.slug)).map((category) => (
                              <li key={category.id}>
                                <Link
                                  href={`/tienda?category=${category.slug}`}
                                  className="text-black hover:text-black/80 transition-all flex items-center gap-3 group/item text-sm font-normal"
                                  onClick={handleLinkClick}
                                >
                                  {category.name}
                                </Link>
                              </li>
                            ))}
                          </ul>
                          <Link
                            href="/tienda"
                            className="inline-flex items-center gap-2 mt-8 text-black text-xs font-medium uppercase tracking-[0.15em] hover:opacity-70 transition-all border-b border-black pb-1"
                            onClick={handleLinkClick}
                          >
                            Ver Todo
                          </Link>
                        </div>

                        <div className="col-span-9 grid grid-cols-4 gap-6">
                          {categories
                            .filter((c) =>
                              ["aretes", "collares", "pulseras", "carteras"].includes(
                                c.slug,
                              ),
                            )
                            .slice(0, 4)
                            .map((category) => (
                              <Link
                                key={category.id}
                                href={`/tienda?category=${category.slug}`}
                                className="group flex flex-col gap-4"
                                onClick={handleLinkClick}
                              >
                                <div className="relative aspect-square bg-[#F5F5F5] overflow-hidden flex items-center justify-center">
                                  <Image
                                    src={
                                      categoryImages[category.slug] ||
                                      category.image_url ||
                                      "/images/placeholder-category.jpg"
                                    }
                                    alt={category.name}
                                    fill
                                    sizes="(max-width: 768px) 100vw, 280px"
                                    className="object-cover mix-blend-multiply transition-transform duration-700 ease-out group-hover:scale-105"
                                  />
                                </div>
                                <h4 className="text-sm font-medium text-black text-center tracking-widest uppercase">
                                  {category.name}
                                </h4>
                              </Link>
                            ))}
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <Link
                href="/nosotros"
                className={cn(
                  "relative text-[18px] font-medium transition-colors group py-1",
                  textColor,
                )}
                style={{ fontFamily: '"ITC Novarese Pro Medium", "ITC Novarese Pro", "Novarese Pro", "ITC Novarese", "Novarese", serif' }}
              >
                Nosotros
                <span className="absolute bottom-0 left-0 w-full h-[3px] bg-current scale-x-0 group-hover:scale-x-100 transition-transform origin-left duration-300 ease-out" />
              </Link>
              <Link
                href="/#contacto"
                className={cn(
                  "relative text-[18px] font-medium transition-colors group py-1",
                  textColor,
                )}
                style={{ fontFamily: '"ITC Novarese Pro Medium", "ITC Novarese Pro", "Novarese Pro", "ITC Novarese", "Novarese", serif' }}
              >
                Contacto
                <span className="absolute bottom-0 left-0 w-full h-[3px] bg-current scale-x-0 group-hover:scale-x-100 transition-transform origin-left duration-300 ease-out" />
              </Link>
            </nav>

            {/* Right: Search and Cart */}
            <div className="absolute right-0 flex items-center gap-12">
              <button
                onClick={() => setSearchOpen(!searchOpen)}
                className={cn("transition-colors", hoverColor)}
              >
                <Search className="h-4 w-4" strokeWidth={1.5} />
              </button>
              <CartSheet scrolled={!isWhiteText} />
            </div>
          </div>
        </div>

        {/* MOBILE LAYOUT & SINGLE ROW DESKTOP LAYOUT (WHEN NOT TRANSPARENT OVERLAY) */}
        <div
          className={cn(
            "grid grid-cols-[1fr_auto_1fr] items-center h-12 w-full lg:hidden",
          )}
        >
          {/* Mobile/Sticky Left Menu */}
          <div className="flex items-center lg:hidden justify-self-start -ml-2">
            <Sheet>
              <SheetTrigger asChild>
                <Button
                  suppressHydrationWarning
                  variant="ghost"
                  size="icon"
                  className={cn(
                    "rounded-none transition-colors",
                    isWhiteText
                      ? "text-white hover:bg-white/10"
                      : "text-black hover:bg-black/5",
                  )}
                >
                  <Menu className="h-6 w-6" strokeWidth={1.5} />
                </Button>
              </SheetTrigger>
              <SheetContent
                side="left"
                className="w-full h-dvh bg-white border-none p-0 overflow-hidden flex flex-col"
              >
                <SheetTitle className="sr-only">Menú de Navegación</SheetTitle>
                <div className="flex flex-col h-full bg-white text-black overflow-y-auto">
                  <div className="p-6 md:p-8 flex items-center justify-between">
                    <div className="flex flex-col">
                      <span className="font-serif font-thin text-3xl md:text-4xl tracking-normal text-black opacity-90">
                        NEZUS
                      </span>
                    </div>
                  </div>

                  <nav className="flex-1 py-10 md:py-16 text-center space-y-8 flex flex-col justify-center items-center">
                    <Link
                      href="/"
                      className="block text-4xl sm:text-5xl font-serif font-thin tracking-normal text-black hover:opacity-60 transition-opacity"
                    >
                      Inicio
                    </Link>
                    <Link
                      href="/tienda"
                      className="block text-4xl sm:text-5xl font-serif font-thin tracking-normal text-black hover:opacity-60 transition-opacity"
                    >
                      Tienda
                    </Link>
                    <Link
                      href="/club-nezus"
                      className="block text-4xl sm:text-5xl font-serif font-thin tracking-normal text-black hover:opacity-60 transition-opacity"
                    >
                      Club Nezus
                    </Link>
                    <Link
                      href="/nosotros"
                      className="block text-4xl sm:text-5xl font-serif font-thin tracking-normal text-black hover:opacity-60 transition-opacity"
                    >
                      Nosotros
                    </Link>
                    <Link
                      href="/#contacto"
                      className="block text-4xl sm:text-5xl font-serif font-thin tracking-normal text-black hover:opacity-60 transition-opacity"
                    >
                      Contacto
                    </Link>

                    <div className="pt-10 md:pt-14 mt-4 text-center w-full max-w-xs mx-auto">
                      <h4 className="text-[10px] sm:text-xs font-bold uppercase tracking-[0.3em] text-black/40 mb-6">
                        Categorías
                      </h4>
                      <div className="space-y-4">
                        {categories.filter(c => ["aretes", "collares", "pulseras", "carteras"].includes(c.slug)).map((category) => (
                          <Link
                            key={category.id}
                            href={`/tienda?category=${category.slug}`}
                            className="block py-2 text-sm sm:text-base font-bold uppercase tracking-[0.2em] text-black hover:text-black/70 transition-colors"
                          >
                            {category.name}
                          </Link>
                        ))}
                      </div>

                      <h4 className="text-[10px] sm:text-xs font-bold uppercase tracking-[0.3em] text-black/40 mt-10 mb-6">
                        Colecciones Especiales
                      </h4>
                      <div className="space-y-4">
                        {categories.filter(c => !["aretes", "collares", "pulseras", "carteras"].includes(c.slug)).map((category) => (
                          <Link
                            key={category.id}
                            href={`/tienda?category=${category.slug}`}
                            className="block py-2 text-sm sm:text-base font-normal text-black hover:text-black/70 transition-colors"
                          >
                            {category.name}
                          </Link>
                        ))}
                      </div>
                    </div>
                  </nav>

                  <div className="p-8 md:p-12 pb-12 md:pb-16 bg-[#FAFAFA] shrink-0 mt-auto">
                    {user ? (
                      <div className="space-y-4 text-center">
                        <Link
                          href="/perfil?tab=wishlist"
                          className="block text-sm font-medium tracking-[0.2em] uppercase text-black hover:opacity-60"
                        >
                          Favoritos
                        </Link>
                        <Link
                          href="/perfil"
                          className="block text-sm font-medium tracking-[0.2em] uppercase text-black hover:opacity-60"
                        >
                          Mi Cuenta
                        </Link>

                        {isAdmin && (
                          <Link
                            href="/admin"
                            className="block text-sm font-medium tracking-[0.2em] uppercase text-black hover:opacity-60 border border-black/10 py-3 mt-2 bg-black/5"
                          >
                            Panel Admin
                          </Link>
                        )}

                        <button
                          onClick={handleSignOut}
                          className="w-full text-xs text-black/50 hover:text-black transition-colors uppercase tracking-widest mt-4"
                        >
                          Cerrar Sesión
                        </button>
                      </div>
                    ) : (
                      <div className="flex flex-col gap-4 text-center">
                        <Link
                          href="/perfil?tab=wishlist"
                          className="block text-sm font-medium tracking-[0.2em] uppercase text-black hover:opacity-60 mb-2"
                        >
                          Favoritos
                        </Link>
                        <Button
                          className="w-full bg-white text-black border border-black rounded-none hover:bg-black hover:text-white transition-all duration-300 font-medium tracking-[0.2em] uppercase text-xs h-12"
                          asChild
                        >
                          <Link href="/login">Ingresar / Unirse</Link>
                        </Button>
                      </div>
                    )}

                    <div className="mt-12 flex justify-center gap-8">
                      {config?.instagram_url && (
                        <a
                          href={config.instagram_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-black hover:opacity-70 transition-all"
                        >
                          <SiInstagram className="w-4 h-4" />
                        </a>
                      )}
                      {config?.tiktok_url && (
                        <a
                          href={config.tiktok_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-black hover:opacity-70 transition-all"
                        >
                          <SiTiktok className="w-4 h-4" />
                        </a>
                      )}
                      {config?.whatsapp_number && (
                        <a
                          href={`https://wa.me/${config.whatsapp_number.replace(/\+/g, "")}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-black hover:opacity-70 transition-all"
                        >
                          <SiWhatsapp className="w-4 h-4" />
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>

          {/* Logo */}
          <Link
            href="/"
            className="flex items-center group relative z-50 justify-self-center lg:justify-self-auto"
          >
            <div className="flex flex-col items-center lg:items-start text-center lg:text-left">
              <span
                className={cn(
                  "font-serif text-[24px] md:text-3xl font-thin tracking-normal leading-none transition-colors duration-500 opacity-90",
                  isWhiteText ? "text-white" : "text-black",
                )}
              >
                NEZUS
              </span>
            </div>
          </Link>

          {/* Action Buttons Right */}
          <div
            className={cn(
              "flex items-center justify-end lg:gap-4 relative z-50 justify-self-end -mr-2 lg:mr-0",
              isTransparentBg && "lg:hidden",
            )}
          >
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setSearchOpen(!searchOpen)}
              className={cn(
                "flex rounded-none transition-colors",
                isWhiteText
                  ? "text-white hover:bg-white/10"
                  : "text-black hover:bg-black/5",
              )}
            >
              <Search className="h-5 w-5" strokeWidth={1.5} />
            </Button>

            {user && (
              <Link href="/perfil">
                <Button
                  variant="ghost"
                  size="icon"
                  className={cn(
                    "relative rounded-none transition-colors",
                    isWhiteText
                      ? "text-white hover:bg-white/10"
                      : "text-black hover:bg-black/5",
                  )}
                >
                  <Heart className="h-5 w-5" strokeWidth={1.5} />
                  {wishlistCount > 0 && (
                    <span
                      className={cn(
                        "absolute top-1 right-1 text-[9px] w-4 h-4 flex items-center justify-center rounded-full",
                        isWhiteText
                          ? "bg-white text-black"
                          : "bg-black text-white",
                      )}
                    >
                      {wishlistCount}
                    </span>
                  )}
                </Button>
              </Link>
            )}

            <CartSheet scrolled={!isWhiteText} />

            <div
              className={cn(
                "hidden lg:block h-6 w-px mx-2 transition-colors",
                isWhiteText ? "bg-white/20" : "bg-black/10",
              )}
            />

            {loading ? (
              <div
                className={cn(
                  "hidden lg:block w-10 h-10 rounded-full animate-pulse",
                  isWhiteText ? "bg-white/10" : "bg-black/5",
                )}
              />
            ) : user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    suppressHydrationWarning
                    variant="ghost"
                    size="icon"
                    className={cn(
                      "hidden lg:flex rounded-none transition-colors",
                      isWhiteText
                        ? "text-white hover:bg-white/10"
                        : "text-black hover:bg-black/5",
                    )}
                  >
                    <User className="h-5 w-5" strokeWidth={1.5} />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align="end"
                  className="w-56 p-2 bg-white border border-black/10 shadow-xl rounded-none text-black"
                >
                  <div className="px-4 py-3 mb-2 border-b border-black/5">
                    <p className="text-sm font-medium truncate">
                      {profile?.full_name || "Mi Cuenta"}
                    </p>
                    <p className="text-[10px] text-black/60 truncate uppercase tracking-widest font-light">
                      {user.email}
                    </p>
                  </div>
                  <DropdownMenuItem
                    asChild
                    className="rounded-none focus:bg-black/5 cursor-pointer py-2.5"
                  >
                    <Link
                      href="/perfil"
                      className="text-xs uppercase tracking-wider font-medium"
                    >
                      Mi Perfil
                    </Link>
                  </DropdownMenuItem>

                  {isAdmin && (
                    <DropdownMenuItem
                      asChild
                      className="rounded-none focus:bg-amber-50 cursor-pointer py-2.5"
                    >
                      <Link
                        href="/admin"
                        className="text-xs uppercase tracking-wider text-amber-600 font-medium"
                      >
                        Panel de Control
                      </Link>
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuItem
                    asChild
                    className="rounded-none focus:bg-black/5 cursor-pointer py-2.5"
                  >
                    <Link
                      href="/perfil?tab=orders"
                      className="text-xs uppercase tracking-wider font-medium"
                    >
                      Pedidos
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    asChild
                    className="rounded-none focus:bg-black/5 cursor-pointer py-2.5"
                  >
                    <Link
                      href="/perfil?tab=wishlist"
                      className="text-xs uppercase tracking-wider font-medium"
                    >
                      Favoritos
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator className="bg-black/5" />
                  <DropdownMenuItem
                    onClick={handleSignOut}
                    className="rounded-none focus:bg-black/5 cursor-pointer py-2.5 text-xs uppercase tracking-wider text-black"
                  >
                    Cerrar Sesión
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <div className="hidden lg:flex items-center gap-4">
                <Link
                  href="/login"
                  className={cn(
                    "text-[11px] font-medium tracking-[0.15em] uppercase transition-colors",
                    isWhiteText
                      ? "text-white/90 hover:text-white"
                      : "text-black/70 hover:text-black",
                  )}
                >
                  Login
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>

      <SearchOverlay isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
    </header>
  );
}
