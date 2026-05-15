"use client"

import Link from "next/link"
import Image from "next/image"
import { useState, useEffect, useMemo } from "react"
import { Menu, User, Heart, Search, ChevronDown, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from "@/components/ui/sheet"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { SiTiktok, SiWhatsapp, SiInstagram } from "@icons-pack/react-simple-icons"
import { CartSheet } from "@/features/cart/cart-sheet"
import { useAuth } from "@/lib/auth-context"
import { useWishlist } from "@/lib/wishlist-context"
import { useRouter } from "next/navigation"
import { cn } from "@/lib/utils"
import { createClient } from "@/lib/supabase/client"
import type { Category } from "@/lib/types"
import { motion, AnimatePresence } from "framer-motion"
import { useAdmin } from "@/lib/admin-context"
import { useSiteConfig } from "@/hooks/use-site-config"
import { SearchOverlay } from "./search-overlay"

import { categoryImages } from "@/lib/constants"

const defaultMessages = [
  "Envíos gratis a todo el Perú en compras mayores a S/100",
  "Pago Seguro y Confirmaciones Directas vía WhatsApp",
  "Asesoría personalizada por WhatsApp",
]

function TopTicker({ scrolled, variant = "transparent" }: { scrolled: boolean, variant?: "transparent" | "solid" }) {
  const { config } = useSiteConfig()
  const [msgIndex, setMsgIndex] = useState(0)

  const messages = config?.announcement_messages?.length 
    ? config.announcement_messages 
    : defaultMessages

  useEffect(() => {
    const timer = setInterval(() => {
      setMsgIndex((prev) => (prev + 1) % messages.length)
    }, 4500)
    return () => clearInterval(timer)
  }, [messages.length])

  const isSolid = scrolled || variant === "solid"

  return (
    <div className={cn(
      "w-full transition-colors duration-500 z-30",
      isSolid
        ? "bg-black text-white py-1 lg:py-1.5"
        : "bg-white/10 backdrop-blur-md border-b border-white/10 py-1 lg:py-2"
    )}>
      <div className="container mx-auto px-4 lg:px-12 max-w-7xl">
        <div className="flex items-center justify-center">

          <div className="relative w-full h-[21px] md:h-[19px] flex items-center justify-center overflow-hidden text-center">
            <AnimatePresence mode="wait">
              <motion.p
                key={msgIndex}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.6, ease: [0.25, 0.4, 0, 1] }}
                className="text-[8px] sm:text-[9px] md:text-[11px] text-white uppercase tracking-[0.15em] font-medium absolute inset-0 flex items-center justify-center px-4 leading-snug"
              >
                {messages[msgIndex]}
              </motion.p>
            </AnimatePresence>
          </div>

        </div>
      </div>
    </div>
  )
}


export function Header({ variant = "transparent", hideTicker = false }: { variant?: "transparent" | "solid", hideTicker?: boolean }) {
  const { user, profile, loading, signOut } = useAuth()
  const { isAdmin } = useAdmin()
  const { config } = useSiteConfig()
  const { itemCount: wishlistCount } = useWishlist()
  const router = useRouter()
  const [showMegaMenu, setShowMegaMenu] = useState(false)
  const [categories, setCategories] = useState<Category[]>([])
  const [searchOpen, setSearchOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const supabase = useMemo(() => createClient(), [])

  useEffect(() => {
    loadCategories()
    const handleScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener("scroll", handleScroll, { passive: true })
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  const isSolid = scrolled || variant === "solid"

  const loadCategories = async () => {
    try {
        const { data } = await supabase
          .from("categories")
          .select("*")
          .order("name")
        
        if (data && data.length > 0) {
            setCategories(data)
        } else {
            // Fallback en caso de que la tabla esté vacía o no responda
            setCategories([
                { id: "1", name: "Aretes", slug: "aretes", image_url: "", created_at: new Date().toISOString() },
                { id: "2", name: "Collares", slug: "collares", image_url: "", created_at: new Date().toISOString() },
                { id: "3", name: "Pulseras", slug: "pulseras", image_url: "", created_at: new Date().toISOString() }
            ])
        }
    } catch (error) {
        console.error("Error loading categories:", error)
    }
  }

  const handleSignOut = async () => {
    await signOut()
    router.push("/")
  }



  return (
    <header
      className={cn(
        "fixed top-0 left-0 right-0 z-50 transition-all duration-500 flex flex-col",
        isSolid
          ? "bg-white/95 backdrop-blur-md border-b border-black/5"
          : "bg-transparent border-transparent"
      )}
    >
      {!hideTicker && <TopTicker scrolled={scrolled} variant={variant} />}
      <div className={cn("container mx-auto px-4 max-w-7xl transition-all duration-500", isSolid ? "py-2" : "py-2 lg:py-4")}>
        <div className="grid grid-cols-[1fr_auto_1fr] lg:flex lg:justify-between items-center h-14 lg:h-16 w-full">
          {/* Mobile Left Actions */}
          <div className="flex items-center lg:hidden justify-self-start -ml-2">
            <Sheet>
              <SheetTrigger asChild>
                <Button suppressHydrationWarning variant="ghost" size="icon" className={cn("rounded-none transition-colors", isSolid ? "text-black hover:bg-black/5" : "text-white hover:bg-white/10")}>
                  <Menu className="h-6 w-6" strokeWidth={1.5} />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-[300px] sm:w-[400px] bg-white border-r border-black/10 p-0">
                <SheetTitle className="sr-only">Menú de Navegación</SheetTitle>
                <div className="flex flex-col h-full bg-white">
                  <div className="p-6 border-b border-black/5 flex items-center gap-3">
                    <div className="flex flex-col">
                      <span className="font-serif font-light text-2xl">NEZUS</span>
                      <span className="text-[8px] tracking-[0.3em] font-light text-black/60 uppercase">Bisutería Artesanal Fina</span>
                    </div>
                  </div>

                  <nav className="flex-1 overflow-y-auto py-8 text-center space-y-6">
                    <Link href="/" className="block text-2xl font-serif font-light tracking-tight hover:opacity-60 transition-opacity">Inicio</Link>
                    <Link href="/tienda" className="block text-2xl font-serif font-light tracking-tight hover:opacity-60 transition-opacity">Tienda</Link>
                    <Link href="/#nosotros" className="block text-2xl font-serif font-light tracking-tight hover:opacity-60 transition-opacity">Nosotros</Link>
                    <Link href="/#contacto" className="block text-2xl font-serif font-light tracking-tight hover:opacity-60 transition-opacity">Contacto</Link>

                    <div className="pt-8 border-t border-black/5">
                      <h4 className="text-[10px] font-medium uppercase tracking-[0.3em] text-black/40 mb-6">Categorías</h4>
                      <div className="space-y-4">
                        {categories.map((category) => (
                          <Link
                            key={category.id}
                            href={`/tienda?category=${category.slug}`}
                            className="block py-2 text-sm font-normal text-black hover:text-black/70 transition-colors"
                          >
                            {category.name}
                          </Link>
                        ))}
                      </div>
                    </div>
                  </nav>

                  <div className="p-8 border-t border-black/5 bg-[#FAFAFA]">
                    {user ? (
                      <div className="space-y-4 text-center">
                        <Link href="/perfil" className="block text-sm font-medium tracking-[0.2em] uppercase hover:opacity-60">Mi Cuenta</Link>
                        
                        {isAdmin && (
                          <Link 
                            href="/admin" 
                            className="block text-sm font-medium tracking-[0.2em] uppercase text-amber-600 hover:opacity-60 border border-amber-600/20 py-3 mt-2"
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
                      <div className="flex flex-col gap-4">
                        <Button className="w-full bg-white text-black border border-black rounded-none hover:bg-black hover:text-white transition-all duration-300 font-medium tracking-[0.2em] uppercase text-xs h-12" asChild>
                          <Link href="/login">Ingresar / Unirse</Link>
                        </Button>
                      </div>
                    )}

                    <div className="mt-12 flex justify-center gap-8">
                      {config?.instagram_url && (
                        <a href={config.instagram_url} target="_blank" rel="noopener noreferrer" className="text-black hover:opacity-70 transition-all">
                          <SiInstagram className="w-4 h-4" />
                        </a>
                      )}
                      {config?.tiktok_url && (
                        <a href={config.tiktok_url} target="_blank" rel="noopener noreferrer" className="text-black hover:opacity-70 transition-all">
                          <SiTiktok className="w-4 h-4" />
                        </a>
                      )}
                      {config?.whatsapp_number && (
                        <a href={`https://wa.me/${config.whatsapp_number.replace(/\+/g, '')}`} target="_blank" rel="noopener noreferrer" className="text-black hover:opacity-70 transition-all">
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
          <Link href="/" className="flex items-center group relative z-50 justify-self-center lg:justify-self-auto">
            <div className="flex flex-col items-center lg:items-start text-center lg:text-left">
              <span className={cn("font-serif text-[22px] md:text-3xl font-light tracking-tight leading-none transition-colors duration-500", isSolid ? "text-black" : "text-white")}>NEZUS</span>
              <span className={cn("text-[5px] md:text-[9px] tracking-[0.3em] uppercase mt-1 transition-colors duration-500", isSolid ? "text-black/60" : "text-white/70")}>Bisutería Artesanal Fina</span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-10">
            {["Inicio", "Nosotros", "Contacto"].map((item) => (
              <Link
                key={item}
                href={item === "Inicio" ? "/" : `/#${item.toLowerCase()}`}
                className={cn("relative text-[10px] font-medium tracking-[0.25em] uppercase transition-colors group py-2", isSolid ? "text-black hover:text-black/70" : "text-white hover:text-white/80")}
              >
                {item}
                <span className={cn("absolute bottom-0 left-0 w-0 h-[1px] transition-all duration-500 group-hover:w-full", isSolid ? "bg-black" : "bg-white")} />
              </Link>
            ))}

            <div
              className="relative"
              onMouseEnter={() => setShowMegaMenu(true)}
              onMouseLeave={() => setShowMegaMenu(false)}
              onKeyDown={(e) => {
                if (e.key === "Escape") setShowMegaMenu(false)
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault()
                  setShowMegaMenu(!showMegaMenu)
                }
              }}
            >
              <button className={cn("flex items-center gap-2 text-[10px] font-medium tracking-[0.25em] uppercase transition-colors py-6 group", isSolid ? "text-black hover:text-black/70" : "text-white hover:text-white/80")}>
                Tienda
                <ChevronDown className={cn("w-3 h-3 transition-transform duration-500 opacity-50", showMegaMenu && "rotate-180")} />
              </button>

              <AnimatePresence>
                {showMegaMenu && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 5 }}
                    transition={{ duration: 0.3, ease: "easeOut" }}
                    className="absolute top-full left-1/2 -translate-x-1/2 w-[900px] bg-white border border-black/5 shadow-2xl p-10 overflow-hidden"
                  >
                    <div className="grid grid-cols-12 gap-12 relative z-10">
                      <div className="col-span-3 space-y-6">
                        <h3 className="text-xs font-medium tracking-[0.2em] uppercase text-black/70 mb-6 border-b border-black/5 pb-4">Explorar</h3>
                        <ul className="space-y-4">
                          {categories.map((category) => (
                            <li key={category.id}>
                              <Link
                                href={`/tienda?category=${category.slug}`}
                                className="text-black hover:text-black/80 transition-all flex items-center gap-3 group/item text-sm font-normal"
                                onClick={() => setShowMegaMenu(false)}
                              >
                                {category.name}
                              </Link>
                            </li>
                          ))}
                        </ul>
                        <Link
                          href="/tienda"
                          className="inline-flex items-center gap-2 mt-8 text-black text-xs font-medium uppercase tracking-[0.15em] hover:opacity-70 transition-all border-b border-black pb-1"
                          onClick={() => setShowMegaMenu(false)}
                        >
                          Ver Todo
                        </Link>
                      </div>

                      <div className="col-span-9 grid grid-cols-3 gap-6">
                        {categories
                          .filter((c) => ["aretes", "collares", "pulseras"].includes(c.slug))
                          .slice(0, 3)
                          .map((category) => (
                            <Link
                              key={category.id}
                              href={`/tienda?category=${category.slug}`}
                              className="group relative overflow-hidden bg-[#FAFAFA] aspect-[3/4]"
                              onClick={() => setShowMegaMenu(false)}
                            >
                              <Image
                                src={categoryImages[category.slug] || category.image_url || "/images/placeholder-category.jpg"}
                                alt={category.name}
                                fill
                                sizes="(max-width: 768px) 100vw, 280px"
                                className="object-cover transition-transform duration-[2s] ease-out group-hover:scale-105"
                              />
                              <div className="absolute inset-x-0 bottom-0 p-6 bg-gradient-to-t from-black/60 to-transparent">
                                <h4 className="text-lg font-serif font-light text-white tracking-wide">{category.name}</h4>
                              </div>
                            </Link>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </nav>

          {/* Action Buttons Right */}
          <div className="flex items-center justify-end lg:gap-4 relative z-50 justify-self-end -mr-2 lg:mr-0">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setSearchOpen(!searchOpen)}
              className={cn("flex rounded-none transition-colors", isSolid ? "text-black hover:bg-black/5" : "text-white hover:bg-white/10")}
            >
              <Search className="h-5 w-5" strokeWidth={1.5} />
            </Button>

            {user && (
              <Link href="/perfil">
                <Button variant="ghost" size="icon" className={cn("relative rounded-none transition-colors", isSolid ? "text-black hover:bg-black/5" : "text-white hover:bg-white/10")}>
                  <Heart className="h-5 w-5" strokeWidth={1.5} />
                  {wishlistCount > 0 && (
                    <span className={cn("absolute top-1 right-1 text-[9px] w-4 h-4 flex items-center justify-center rounded-full", isSolid ? "bg-black text-white" : "bg-white text-black")}>
                      {wishlistCount}
                    </span>
                  )}
                </Button>
              </Link>
            )}

            <CartSheet scrolled={scrolled} />

            <div className={cn("hidden lg:block h-6 w-[1px] mx-2 transition-colors", isSolid ? "bg-black/10" : "bg-white/20")} />

            {loading ? (
              <div className={cn("hidden lg:block w-10 h-10 rounded-full animate-pulse", isSolid ? "bg-black/5" : "bg-white/10")} />
            ) : user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button suppressHydrationWarning variant="ghost" size="icon" className={cn("hidden lg:flex rounded-none transition-colors", isSolid ? "text-black hover:bg-black/5" : "text-white hover:bg-white/10")}>
                    <User className="h-5 w-5" strokeWidth={1.5} />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56 p-2 bg-white border border-black/10 shadow-xl rounded-none">
                  <div className="px-4 py-3 mb-2 border-b border-black/5">
                    <p className="text-sm font-medium truncate text-black">{profile?.full_name || "Mi Cuenta"}</p>
                    <p className="text-[10px] text-black/60 truncate uppercase tracking-widest font-light">{user.email}</p>
                  </div>
                  <DropdownMenuItem asChild className="rounded-none focus:bg-black/5 cursor-pointer py-2.5">
                    <Link href="/perfil" className="text-xs uppercase tracking-wider text-black font-medium">Mi Perfil</Link>
                  </DropdownMenuItem>

                  {isAdmin && (
                    <DropdownMenuItem asChild className="rounded-none focus:bg-amber-50 cursor-pointer py-2.5">
                      <Link href="/admin" className="text-xs uppercase tracking-wider text-amber-600 font-medium">Panel de Control</Link>
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuItem asChild className="rounded-none focus:bg-black/5 cursor-pointer py-2.5">
                    <Link href="/perfil?tab=orders" className="text-xs uppercase tracking-wider text-black font-medium">Pedidos</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild className="rounded-none focus:bg-black/5 cursor-pointer py-2.5">
                    <Link href="/perfil?tab=wishlist" className="text-xs uppercase tracking-wider text-black font-medium">Favoritos</Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator className="bg-black/5" />
                  <DropdownMenuItem onClick={handleSignOut} className="rounded-none focus:bg-black/5 text-black cursor-pointer py-2.5 text-xs uppercase tracking-wider">
                    Cerrar Sesión
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <div className="hidden lg:flex items-center gap-4">
                <Link href="/login" className={cn("text-[10px] font-medium tracking-[0.25em] uppercase transition-colors", isSolid ? "text-black/70 hover:text-black" : "text-white/80 hover:text-white")}>
                  Login
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>

      <SearchOverlay isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
    </header>
  )
}
