"use client";

import Link from "next/link";
import { useState } from "react";
import {
  MapPin,
  User,
  Heart,
  Search,
  ChevronDown,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { CartSheet } from "@/features/cart/cart-sheet";
import { useShippingRules } from "@/hooks/use-site-config";
import { formatThreshold } from "@/lib/store-settings";
import { MegaMenu } from "./mega-menu";
import { cn } from "@/lib/utils";
import type { Category, Profile } from "@/lib/types";
import type { User as SupabaseUser } from "@supabase/supabase-js";

interface HeaderDesktopProps {
  scrolled: boolean;
  isWhiteText: boolean;
  textColor: string;
  hoverColor: string;
  headerConfig: any;
  wishlistCount: number;
  isMounted: boolean;
  loading: boolean;
  user: SupabaseUser | null;
  profile: Profile | null;
  isAdmin: boolean;
  categories: Category[];
  handleSignOut: () => Promise<void>;
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
}

export function HeaderDesktop({
  scrolled,
  isWhiteText,
  textColor,
  hoverColor,
  headerConfig,
  wishlistCount,
  isMounted,
  loading,
  user,
  profile,
  isAdmin,
  categories,
  handleSignOut,
  searchOpen,
  setSearchOpen,
}: HeaderDesktopProps) {
  const [showMegaMenu, setShowMegaMenu] = useState(false);
  const { freeShippingThreshold } = useShippingRules();

  const handleLinkClick = () => {
    setTimeout(() => {
      setShowMegaMenu(false);
    }, 100);
  };

  return (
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
              desde {formatThreshold(freeShippingThreshold)}
            </span>
          </span>
        </div>
        {/* Right */}
        <div className="w-1/3 flex justify-end items-center gap-12">
          {headerConfig.showClubNezus && (
            <Link
              href="/club-nezus"
              className={cn("transition-colors", hoverColor)}
            >
              Club Nezus
            </Link>
          )}
          {headerConfig.showUser && (
            !isMounted || loading ? (
              <div
                className={cn(
                  "w-4 h-4 animate-pulse rounded-full",
                  isWhiteText ? "bg-white/20" : "bg-black/10",
                )}
              />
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
                    <span>{profile?.full_name?.split(' ')[0] || "Mi Cuenta"}</span>
                  </button>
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
                    className="rounded-none focus:bg-black/5 cursor-pointer py-2.5 text-danger focus:text-danger"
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
            )
          )}
          {headerConfig.showWishlist && (
            <Link
              href="/perfil?tab=wishlist"
              aria-label={wishlistCount > 0 ? `Favoritos (${wishlistCount})` : "Favoritos"}
              className={cn("transition-colors relative", hoverColor)}
            >
              <Heart className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
              {wishlistCount > 0 && (
                <span aria-hidden="true" className="absolute -top-1.5 -right-1.5 w-3.5 h-3.5 flex items-center justify-center bg-black text-white text-[8px] rounded-full">
                  {wishlistCount}
                </span>
              )}
            </Link>
          )}
        </div>
      </div>

      {/* Row 2: Giant Logo */}
      <div
        className={cn(
          "flex justify-center items-center w-full relative z-10 transition-all duration-700 ease-in-out",
          scrolled
            ? "h-0 pointer-events-none py-0"
            : "h-20 md:h-30 py-4 md:py-6",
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
            style={{
              fontSize: headerConfig.logoSize === 'sm'
                ? 'clamp(2rem, 5vw, 4.5rem)'
                : headerConfig.logoSize === 'lg'
                ? 'clamp(4.5rem, 11vw, 10rem)'
                : 'clamp(3.5rem, 8vw, 7.5rem)'
            }}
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
                  : `/${item.toLowerCase()}`
              }
              className={cn(
                "relative text-[18px] font-medium transition-colors group py-1",
                textColor,
              )}
              style={{ fontFamily: '"ITC Novarese Pro Medium", "ITC Novarese Pro", "Novarese Pro", "ITC Novarese", "Novarese", serif' }}
            >
              {item}
              <span className="absolute bottom-0 left-0 w-full h-0.75 bg-current scale-x-0 group-hover:scale-x-100 transition-transform origin-left duration-300 ease-out" />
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
              <span className="absolute bottom-1 left-0 w-full h-0.75 bg-current scale-x-0 group-hover:scale-x-100 transition-transform origin-left duration-300 ease-out" />
            </button>

            <MegaMenu
              isOpen={showMegaMenu}
              categories={categories}
              onLinkClick={handleLinkClick}
            />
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
            <span className="absolute bottom-0 left-0 w-full h-0.75 bg-current scale-x-0 group-hover:scale-x-100 transition-transform origin-left duration-300 ease-out" />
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
            <span className="absolute bottom-0 left-0 w-full h-0.75 bg-current scale-x-0 group-hover:scale-x-100 transition-transform origin-left duration-300 ease-out" />
          </Link>
        </nav>

        {/* Right: Search and Cart */}
        <div className="absolute right-0 flex items-center gap-12">
          {headerConfig.showSearch && (
            <button
              type="button"
              aria-label="Buscar"
              aria-haspopup="dialog"
              aria-expanded={searchOpen}
              onClick={() => setSearchOpen(!searchOpen)}
              className={cn("transition-colors", hoverColor)}
            >
              <Search className="h-4 w-4" strokeWidth={1.5} />
            </button>
          )}
          {headerConfig.showCart && (
            <CartSheet scrolled={!isWhiteText} />
          )}
        </div>
      </div>
    </div>
  );
}
