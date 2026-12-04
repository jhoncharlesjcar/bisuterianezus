"use client";

import Link from "next/link";
import {
  Menu,
  User,
  Heart,
  Search,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
  SheetTitle,
  SheetDescription,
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
import { cn } from "@/lib/utils";
import type { Category, Profile } from "@/lib/types";
import type { User as SupabaseUser } from "@supabase/supabase-js";

interface HeaderMobileProps {
  mobileMenuOpen: boolean;
  setMobileMenuOpen: (open: boolean) => void;
  isWhiteText: boolean;
  isTransparentBg: boolean;
  headerConfig: any;
  wishlistCount: number;
  loading: boolean;
  user: SupabaseUser | null;
  profile: Profile | null;
  isAdmin: boolean;
  categories: Category[];
  config: any;
  handleSignOut: () => Promise<void>;
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
}

export function HeaderMobile({
  mobileMenuOpen,
  setMobileMenuOpen,
  isWhiteText,
  isTransparentBg,
  headerConfig,
  wishlistCount,
  loading,
  user,
  profile,
  isAdmin,
  categories,
  config,
  handleSignOut,
  searchOpen,
  setSearchOpen,
}: HeaderMobileProps) {
  return (
    <div
      className={cn(
        "grid grid-cols-[1fr_auto_1fr] items-center h-12 w-full lg:hidden",
      )}
    >
      {/* Mobile/Sticky Left Menu */}
      <div className="flex items-center lg:hidden justify-self-start -ml-2">
        <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
          <SheetTrigger asChild>
            <Button
              suppressHydrationWarning
              variant="ghost"
              aria-label="Abrir menú"
              className={cn(
                "rounded-none transition-colors h-11 w-11 flex items-center justify-center p-0",
                isWhiteText
                  ? "text-white hover:bg-white/10"
                  : "text-black hover:bg-black/5",
              )}
            >
              <Menu className="h-6 w-6" strokeWidth={1.5} aria-hidden="true" />
            </Button>
          </SheetTrigger>
          <SheetContent
            side="left"
            className="w-full h-dvh bg-white border-none p-0 overflow-hidden flex flex-col"
          >
            <SheetTitle className="sr-only">Menú de Navegación</SheetTitle>
            <SheetDescription className="sr-only">Menú de navegación principal del sitio</SheetDescription>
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
                  onClick={() => setMobileMenuOpen(false)}
                  className="block text-4xl sm:text-5xl font-serif font-thin tracking-normal text-black hover:opacity-60 transition-opacity"
                >
                  Inicio
                </Link>
                <Link
                  href="/tienda"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block text-4xl sm:text-5xl font-serif font-thin tracking-normal text-black hover:opacity-60 transition-opacity"
                >
                  Tienda
                </Link>
                <Link
                  href="/club-nezus"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block text-4xl sm:text-5xl font-serif font-thin tracking-normal text-black hover:opacity-60 transition-opacity"
                >
                  Club Nezus
                </Link>
                <Link
                  href="/nosotros"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block text-4xl sm:text-5xl font-serif font-thin tracking-normal text-black hover:opacity-60 transition-opacity"
                >
                  Nosotros
                </Link>
                <Link
                  href="/#contacto"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block text-4xl sm:text-5xl font-serif font-thin tracking-normal text-black hover:opacity-60 transition-opacity"
                >
                  Contacto
                </Link>

                <div className="pt-10 md:pt-14 mt-4 text-center w-full max-w-xs mx-auto">
                  <h4 className="text-[10px] sm:text-xs font-bold uppercase tracking-[0.3em] text-black/60 mb-6">
                    Categorías
                  </h4>
                  <div className="space-y-4">
                    {categories.filter(c => c && c.slug && ["aretes", "collares", "pulseras", "carteras"].includes(c.slug)).map((category) => (
                      <Link
                        key={category.id}
                        href={`/${category.slug}`}
                        onClick={() => setMobileMenuOpen(false)}
                        className="block py-2 text-sm sm:text-base font-bold uppercase tracking-[0.2em] text-black hover:text-black/70 transition-colors"
                      >
                        {category.name}
                      </Link>
                    ))}
                  </div>

                  <h4 className="text-[10px] sm:text-xs font-bold uppercase tracking-[0.3em] text-black/60 mt-10 mb-6">
                    Colecciones Especiales
                  </h4>
                  <div className="space-y-4">
                    {categories.filter(c => c && c.slug && !["aretes", "collares", "pulseras", "carteras"].includes(c.slug)).map((category) => (
                      <Link
                        key={category.id}
                        href={`/tienda?category=${category.slug}`}
                        onClick={() => setMobileMenuOpen(false)}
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
                      onClick={() => setMobileMenuOpen(false)}
                      className="block text-sm font-medium tracking-[0.2em] uppercase text-black hover:opacity-60"
                    >
                      Favoritos
                    </Link>
                    <Link
                      href="/perfil"
                      onClick={() => setMobileMenuOpen(false)}
                      className="block text-sm font-medium tracking-[0.2em] uppercase text-black hover:opacity-60"
                    >
                      Mi Cuenta
                    </Link>

                    {isAdmin && (
                      <Link
                        href="/admin"
                        onClick={() => setMobileMenuOpen(false)}
                        className="block text-sm font-medium tracking-[0.2em] uppercase text-black hover:opacity-60 border border-black/10 py-3 mt-2 bg-black/5"
                      >
                        Panel Admin
                      </Link>
                    )}

                    <button
                      onClick={() => {
                        handleSignOut();
                        setMobileMenuOpen(false);
                      }}
                      className="w-full text-xs text-black/60 hover:text-black transition-colors uppercase tracking-widest mt-4"
                    >
                      Cerrar Sesión
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-col gap-4 text-center">
                    <Link
                      href="/perfil?tab=wishlist"
                      onClick={() => setMobileMenuOpen(false)}
                      className="block text-sm font-medium tracking-[0.2em] uppercase text-black hover:opacity-60 mb-2"
                    >
                      Favoritos
                    </Link>
                    <Button
                      className="w-full bg-white text-black border border-black rounded-none hover:bg-black hover:text-white transition-all duration-300 font-medium tracking-[0.2em] uppercase text-xs h-12"
                      asChild
                    >
                      <Link href="/login" onClick={() => setMobileMenuOpen(false)}>Ingresar / Unirse</Link>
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
          aria-label="Buscar"
          aria-haspopup="dialog"
          aria-expanded={searchOpen}
          onClick={() => setSearchOpen(!searchOpen)}
          className={cn(
            "flex rounded-none transition-colors h-11 w-11 items-center justify-center p-0",
            isWhiteText
              ? "text-white hover:bg-white/10"
              : "text-black hover:bg-black/5",
          )}
        >
          <Search className="h-5 w-5" strokeWidth={1.5} />
        </Button>

        {headerConfig.showWishlist && (
          <Button
            asChild
            variant="ghost"
            className={cn(
              "relative rounded-none transition-colors h-11 w-11 flex items-center justify-center p-0",
              isWhiteText
                ? "text-white hover:bg-white/10"
                : "text-black hover:bg-black/5",
            )}
          >
            <Link
              href="/perfil?tab=wishlist"
              aria-label={wishlistCount > 0 ? `Favoritos (${wishlistCount})` : "Favoritos"}
            >
              <Heart className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
              {wishlistCount > 0 && (
                <span
                  aria-hidden="true"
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
            </Link>
          </Button>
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
  );
}
