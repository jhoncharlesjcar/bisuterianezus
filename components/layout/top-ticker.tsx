"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { Pause, Play, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useSiteConfig } from "@/hooks/use-site-config";
import { getShippingRules, formatThreshold } from "@/lib/store-settings";
import { useMediaQuery } from "@/hooks/use-media-query";

export function TopTicker({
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
  const [userPaused, setUserPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)") === true;
  // The desktop header already shows the free-shipping line under the logo
  const isDesktop = useMediaQuery("(min-width: 1024px)") === true;

  const defaultMessages = [
    ...(isDesktop ? [] : [`Envíos gratis a todo el Perú desde ${formatThreshold(getShippingRules(config).freeShippingThreshold)}`]),
    "Pago seguro y confirmación directa por WhatsApp",
    "Asesoría personalizada por WhatsApp",
  ];
  const messages = config?.announcement_messages?.length
    ? config.announcement_messages
    : defaultMessages;
  const current = messages[msgIndex % messages.length];
  const rotating = messages.length > 1;
  const paused = userPaused || hovered;

  useEffect(() => {
    if (!rotating || paused) return;
    const timer = setInterval(() => {
      setMsgIndex((prev) => (prev + 1) % messages.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [messages.length, rotating, paused]);

  return (
    <div
      className={cn(
        "w-full transition-colors duration-500 z-30",
        "bg-black border-b border-white/5 py-2 relative text-white",
      )}
    >
      <div
        className="container mx-auto px-4 lg:px-12 max-w-7xl flex items-center justify-between"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onFocus={() => setHovered(true)}
        onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setHovered(false); }}
      >
        {rotating ? (
          <button
            type="button"
            onClick={() => setUserPaused((v) => !v)}
            aria-label={userPaused ? "Reanudar anuncios" : "Pausar anuncios"}
            aria-pressed={userPaused}
            className="text-white/70 hover:text-white transition-colors absolute left-4 lg:left-12 top-1/2 -translate-y-1/2 p-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            {userPaused ? <Play className="w-3.5 h-3.5" aria-hidden="true" /> : <Pause className="w-3.5 h-3.5" aria-hidden="true" />}
          </button>
        ) : (
          <div className="w-6 shrink-0 lg:block hidden" />
        )}
        <div className="flex-1 flex items-center justify-center text-center overflow-hidden h-12 sm:h-6 relative px-6 sm:px-8">
          <AnimatePresence>
            <motion.div
              key={msgIndex}
              initial={reducedMotion ? { opacity: 0 } : { y: "-100%", opacity: 0 }}
              animate={reducedMotion ? { opacity: 1 } : { y: "0%", opacity: 1 }}
              exit={reducedMotion ? { opacity: 0 } : { y: "100%", opacity: 0 }}
              transition={{ duration: reducedMotion ? 0.2 : 0.6, ease: [0.16, 1, 0.3, 1] }}
              className="absolute inset-0 flex items-center justify-center"
            >
              <p className="text-[13px] sm:text-[15px] font-bold flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 px-2 text-center leading-tight">
                <span className="max-w-70 sm:max-w-none block opacity-90">{current}</span>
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
            type="button"
            onClick={onClose}
            className="text-white/70 hover:text-white transition-colors absolute right-4 lg:right-12 top-1/2 -translate-y-1/2 p-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            aria-label="Cerrar anuncio"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  );
}
