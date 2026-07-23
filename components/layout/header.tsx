"use client";

import { useState, useEffect, useMemo } from "react";
import { usePathname, useRouter } from "next/navigation";
import { TopTicker } from "./top-ticker";
import { SearchOverlay } from "./search-overlay";
import { HeaderDesktop } from "./header-desktop";
import { HeaderMobile } from "./header-mobile";
import { useAuth } from "@/lib/auth-context";
import { useWishlist } from "@/lib/wishlist-context";
import { useAdmin } from "@/lib/admin-context";
import { useSiteConfig } from "@/hooks/use-site-config";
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
  const { config } = useSiteConfig();
  const { config: studioConfig } = useStudioConfig();
  const headerConfig = studioConfig.header;
  const { itemCount: wishlistCount } = useWishlist();
  const router = useRouter();
  const pathname = usePathname();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [searchOpen, setSearchOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [tickerOpen, setTickerOpen] = useState(true);
  const [visible, setVisible] = useState(true);
  const [isMounted, setIsMounted] = useState(false);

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

  const isTransparentBg = variant === "transparent" && !scrolled;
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
      className={cn(
        headerConfig.sticky ? "fixed" : "absolute",
        "top-0 left-0 right-0 z-50 flex flex-col",
        isTransparentBg
          ? isWhiteText
            ? "bg-transparent text-white border-b border-transparent"
            : "bg-transparent text-black border-b border-transparent"
          : headerConfig.glassEffect
            ? "bg-white/95 border-b border-transparent shadow-sm"
            : "bg-white border-b border-transparent shadow-sm",
      )}
      style={{
        transform: visible ? "translateY(0)" : "translateY(-100%)",
        backdropFilter: !isTransparentBg && headerConfig.glassEffect
          ? `blur(var(--studio-header-blur, ${headerConfig.blurAmount}))`
          : undefined,
        WebkitBackdropFilter: !isTransparentBg && headerConfig.glassEffect
          ? `blur(var(--studio-header-blur, ${headerConfig.blurAmount}))`
          : undefined,
        transition:
          "transform 0.4s cubic-bezier(0.16, 1, 0.3, 1), background-color 0.6s cubic-bezier(0.25, 0.4, 0, 1), border-color 0.6s cubic-bezier(0.25, 0.4, 0, 1), padding 0.6s cubic-bezier(0.25, 0.4, 0, 1)",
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
          "container mx-auto px-4 max-w-370px transition-all duration-500",
          isWhiteText ? "py-2 lg:py-3" : "py-1 lg:py-2",
        )}
      >
        {/* Desktop Layout */}
        <HeaderDesktop
          scrolled={scrolled}
          isWhiteText={isWhiteText}
          textColor={textColor}
          hoverColor={hoverColor}
          headerConfig={headerConfig}
          wishlistCount={wishlistCount}
          isMounted={isMounted}
          loading={loading}
          user={user}
          profile={profile}
          isAdmin={isAdmin}
          categories={categories}
          handleSignOut={handleSignOut}
          searchOpen={searchOpen}
          setSearchOpen={setSearchOpen}
        />

        {/* Mobile Layout */}
        <HeaderMobile
          mobileMenuOpen={mobileMenuOpen}
          setMobileMenuOpen={setMobileMenuOpen}
          isWhiteText={isWhiteText}
          isTransparentBg={isTransparentBg}
          headerConfig={headerConfig}
          wishlistCount={wishlistCount}
          loading={loading}
          user={user}
          profile={profile}
          isAdmin={isAdmin}
          categories={categories}
          config={config}
          handleSignOut={handleSignOut}
          searchOpen={searchOpen}
          setSearchOpen={setSearchOpen}
        />
      </div>

      <SearchOverlay isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
    </header>
  );
}
