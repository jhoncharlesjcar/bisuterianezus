"use client";

import Link from "next/link";
import { MapPin, User } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { HeaderConfig } from "@/features/studio/types/header.types";
import { cn } from "@/lib/utils";
import type { Profile } from "@/lib/types";
import type { User as SupabaseUser } from "@supabase/supabase-js";

interface HeaderDesktopProps {
  announcement: React.ReactNode;
  scrolled: boolean;
  isWhiteText: boolean;
  textColor: string;
  hoverColor: string;
  headerConfig: HeaderConfig;
  isMounted: boolean;
  loading: boolean;
  user: SupabaseUser | null;
  profile: Profile | null;
  isAdmin: boolean;
  handleSignOut: () => Promise<void>;
}

export function HeaderDesktop({
  announcement,
  scrolled,
  isWhiteText,
  textColor,
  hoverColor,
  headerConfig,
  isMounted,
  loading,
  user,
  profile,
  isAdmin,
  handleSignOut,
}: HeaderDesktopProps) {
  return (
    <div className="hidden lg:block">
      <div inert={scrolled}
        className={cn(
          "hidden lg:flex items-center justify-between w-full text-[13px] font-normal tracking-[0.025rem] transition-[height,opacity,color] duration-300 ease-in-out motion-reduce:transition-none",
          scrolled ? "h-0 opacity-0 overflow-hidden" : "h-[35px] opacity-100",
          textColor,
        )}
      >
        {/* Left */}
        <div className="flex-1 flex justify-start">
          <a
            href="#contacto"
            className={cn(
              "flex items-center gap-2 transition-colors",
              hoverColor,
            )}
          >
            <MapPin className="h-4 w-4" strokeWidth={1.5} />
            <span className="store-label">Tienda</span>
          </a>
        </div>
        <div className="w-[49%] max-w-[40rem] text-center">
          {announcement}
        </div>
        {/* Right */}
        <div className="flex-1 min-w-0 flex justify-end items-center gap-5 xl:gap-9 whitespace-nowrap">
          {headerConfig.showClubNezus && (
            <Link
              href="/club-nezus"
              className={cn("transition-colors", hoverColor)}
            >
              <span className="store-label">Club Nezus</span>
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
                      "flex min-w-0 items-center gap-2 transition-colors",
                      hoverColor,
                    )}
                  >
                    <User className="h-4 w-4" strokeWidth={1.5} />
                    <span className="truncate">{profile?.full_name?.split(' ')[0] || "Mi Cuenta"}</span>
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
                <span className="store-label">Iniciar sesión</span>
              </Link>
            )
          )}

        </div>
      </div>
    </div>
  );
}
