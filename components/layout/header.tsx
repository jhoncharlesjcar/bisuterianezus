"use client";

import { useState, useEffect, useRef, useLayoutEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { TopTicker } from "./top-ticker";
import { SearchOverlay } from "./search-overlay";
import { HeaderDesktop } from "./header-desktop";
import { NavigationDrawer } from "./navigation-drawer";
import Link from "next/link";
import { Heart, Search } from "lucide-react";
import { CartSheet } from "@/features/cart/cart-sheet";
import { useAuth } from "@/lib/auth-context";
import { useWishlist } from "@/lib/wishlist-context";
import { useAdmin } from "@/lib/admin-context";
import { useStudioConfig } from "@/features/studio/components/shell/studio-preview-provider";
import { fallbackCategories } from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { Category } from "@/lib/types";

export function Header({
  variant = "transparent",
  hideTicker = false,
}: {
  variant?: "transparent" | "solid";
  hideTicker?: boolean;
}) {
  const { user, profile, loading, signOut } = useAuth();
  const { isAdmin } = useAdmin();
  const { config: studioConfig } = useStudioConfig();
  const headerConfig = studioConfig.header;
  const { itemCount: wishlistCount } = useWishlist();
  const router = useRouter();
  const pathname = usePathname();

  const [scrolled, setScrolled] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  // Reserve the expanded height on interior pages. Ignore the collapse while scrolling.
  useLayoutEffect(() => {
    const header = headerRef.current;
    const wrapper = header?.parentElement;
    if (!header || !wrapper || scrolled) return;
    const measure = () => wrapper.style.setProperty("--store-header", `${header.offsetHeight}px`);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(header);
    return () => observer.disconnect();
  }, [scrolled]);

  const [menuOpen, setMenuOpen] = useState(false);
  const [categories, setCategories] = useState<Category[]>(fallbackCategories);
  const [searchOpen, setSearchOpen] = useState(false);
  const [tickerOpen, setTickerOpen] = useState(true);
  const [focusVisible, setFocusVisible] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
    loadCategories();
    const handleScroll = () => setScrolled(window.scrollY > 20);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const isTransparentBg = variant === "transparent" && headerConfig.transparent && !scrolled && !hovered && !focusVisible && !menuOpen && !searchOpen;
  const isWhiteText = isTransparentBg && pathname === "/";

  const textColor = isWhiteText ? "text-white" : "text-black";
  const hoverColor = isWhiteText ? "hover:text-[#B59D7C]" : "hover:text-black/60";

  const loadCategories = async () => {
    try {
      const res = await fetch("/api/categories");
      if (res.ok) {
        const data = await res.json();
        const apiCats: Category[] = (data.categories || []).filter(Boolean);
        const merged = [
          ...apiCats,
          ...fallbackCategories.filter(f => Boolean(f) && !apiCats.some(c => c && (c.slug || "").toLowerCase() === (f.slug || "").toLowerCase()))
        ];
        setCategories(merged);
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

  return (
    <header
      ref={headerRef}
      data-expanded-overlay={isWhiteText}
      onFocus={event => setFocusVisible(event.target.matches(":focus-visible"))}
      onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setFocusVisible(false); }}
      onPointerEnter={(e) => { if (e.pointerType === "mouse") setHovered(true); }}
      onPointerLeave={() => setHovered(false)}
      className={cn(
        headerConfig.sticky ? "fixed" : "absolute",
        "store-header top-0 left-0 right-0 z-50 flex flex-col",
        isTransparentBg
          ? isWhiteText
            ? "bg-transparent text-white border-b border-transparent"
            : "bg-transparent text-black border-b border-transparent"
          : headerConfig.glassEffect
            ? "bg-white/95 border-b border-black/[0.07]"
            : "bg-white border-b border-black/[0.07]",
      )}
      style={{
        backdropFilter: !isTransparentBg && headerConfig.glassEffect
          ? `blur(var(--studio-header-blur, ${headerConfig.blurAmount}))`
          : undefined,
        WebkitBackdropFilter: !isTransparentBg && headerConfig.glassEffect
          ? `blur(var(--studio-header-blur, ${headerConfig.blurAmount}))`
          : undefined,

      }}
    >
      <div className="mx-auto w-full max-w-[1920px] px-[15px] md:px-[34px]">
        <HeaderDesktop
          announcement={!hideTicker && tickerOpen ? (
            <TopTicker embedded onClose={() => setTickerOpen(false)} />
          ) : null}
          scrolled={scrolled}
          isWhiteText={isWhiteText}
          textColor={textColor}
          hoverColor={hoverColor}
          headerConfig={headerConfig}
          isMounted={isMounted}
          loading={loading}
          user={user}
          profile={profile}
          isAdmin={isAdmin}
          handleSignOut={handleSignOut}
        />
        <div className="relative flex h-[52px] items-center justify-between md:h-16">
          <NavigationDrawer
            open={menuOpen}
            onOpenChange={setMenuOpen}
            categories={categories}
            headerConfig={headerConfig}
            wishlistCount={wishlistCount}
            signedIn={!!user}
            isAdmin={isAdmin}
            handleSignOut={handleSignOut}
            announcement={!hideTicker && tickerOpen ? (
              <TopTicker onClose={() => setTickerOpen(false)} />
            ) : null}
          />
          <Link
            href="/"
            aria-label="Nezus, inicio"
            className={cn(
              "store-wordmark absolute left-1/2 -translate-x-1/2 font-serif font-normal tracking-normal leading-none",
              "text-[clamp(28px,9.65vw,40px)] md:text-[54px]",
              scrolled && { sm: "lg:scale-100", md: "lg:scale-[0.875]", lg: "lg:scale-[0.77778]" }[headerConfig.logoSize],
              {
                sm: "lg:text-[48px]", md: "lg:text-[64px]", lg: "lg:text-[72px]",
              }[headerConfig.logoSize]
            )}
          >
            NEZUS
          </Link>
          <div className="flex items-center -mr-2 md:gap-3 xl:gap-4">
            {headerConfig.showSearch && (
              <button
                type="button"
                aria-label="Buscar"
                aria-haspopup="dialog"
                aria-expanded={searchOpen}
                onClick={() => setSearchOpen(true)}
                className={cn("grid size-11 place-items-center transition-colors", hoverColor)}
              >
                <Search className="size-[22px] md:size-[32px]" strokeWidth={1.25} aria-hidden />
              </button>
            )}
            {headerConfig.showWishlist && (
              <Link
                href="/favoritos"
                aria-label={wishlistCount ? `Favoritos (${wishlistCount})` : "Favoritos"}
                className={cn("relative hidden size-11 place-items-center min-[480px]:grid", hoverColor)}
              >
                <Heart className="size-[22px] md:size-[29px]" strokeWidth={1.15} aria-hidden />
                <span aria-hidden className={cn(
                  "absolute bottom-1 right-0 grid h-[18px] min-w-[18px] place-items-center rounded-full px-1 text-[10px] leading-none",
                  isWhiteText ? "bg-white text-black" : "bg-black text-white"
                )}>{wishlistCount}</span>
              </Link>
            )}
            {headerConfig.showCart && <CartSheet scrolled={!isWhiteText} />}
          </div>
        </div>
      </div>
      <SearchOverlay isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
    </header>
  );
}
