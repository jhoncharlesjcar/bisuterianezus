"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { Pause, Play, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useSiteConfig, useBusinessWhatsApp } from "@/hooks/use-site-config";
import { getShippingRules, formatThreshold } from "@/lib/store-settings";
import { useMediaQuery } from "@/hooks/use-media-query";

export function TopTicker({
  embedded = false,
  onClose,
}: {
  embedded?: boolean;
  onClose?: () => void;
}) {
  const phone = useBusinessWhatsApp();
  const { config } = useSiteConfig();
  const [msgIndex, setMsgIndex] = useState(0);
  const [userPaused, setUserPaused] = useState<boolean | null>(null);
  const [hovered, setHovered] = useState(false);
  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)") === true;

  const defaultMessages = [
    `Envíos gratis a todo el Perú desde ${formatThreshold(getShippingRules(config).freeShippingThreshold)}`,
    "Pago seguro y confirmación directa por WhatsApp",
    "Asesoría personalizada por WhatsApp",
  ];
  const messages = config?.announcement_messages?.length
    ? config.announcement_messages
    : defaultMessages;
  const current = messages[msgIndex % messages.length];
  const rotating = messages.length > 1;
  const stopped = userPaused ?? reducedMotion;
  const paused = stopped || hovered;
  const advice = /asesoría.*whatsapp/i.test(current);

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
        embedded ? "relative text-inherit" : "relative bg-black py-1 text-white",
      )}
    >
      <div
        className="mx-auto px-3 max-w-7xl flex items-center justify-between"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onFocus={() => setHovered(true)}
        onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setHovered(false); }}
      >
        {rotating ? (
          <button
            type="button"
            onClick={() => setUserPaused(!stopped)}
            aria-label={stopped ? "Reanudar anuncios" : "Pausar anuncios"}
            aria-pressed={stopped}
            className="opacity-80 hover:opacity-100 transition-colors absolute left-0 z-10 size-11 lg:size-9 grid place-items-center top-1/2 -translate-y-1/2 p-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            {stopped ? <Play className="w-3.5 h-3.5" aria-hidden="true" /> : <Pause className="w-3.5 h-3.5" aria-hidden="true" />}
          </button>
        ) : (
          <div className="w-6 shrink-0 lg:block hidden" />
        )}
        <div className="flex-1 flex items-center justify-center text-center overflow-hidden h-14 lg:h-9 relative mx-8">
          <AnimatePresence initial={false} mode="wait">
            <motion.div
              key={msgIndex}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reducedMotion ? 0 : 0.15, ease: "easeInOut" }}
              className="absolute inset-0 flex items-center justify-center"
            >
              <p className="text-xs sm:text-[13px] font-normal tracking-[0.025rem] flex flex-col lg:flex-row items-center justify-center gap-1 sm:gap-2 px-2 text-center leading-tight">
                <span className="max-w-70 sm:max-w-none block opacity-90">{current}</span>
                <Link
                  href={advice ? `https://wa.me/${phone}` : "/tienda"}
                  className="underline underline-offset-[3px] hover:opacity-80 transition-colors font-medium mt-0.5 sm:mt-0"
                >
                  {advice ? "Contactar" : "Ver tienda"}
                </Link>
              </p>
            </motion.div>
          </AnimatePresence>
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="opacity-80 hover:opacity-100 transition-colors absolute right-0 z-10 size-11 lg:size-9 grid place-items-center top-1/2 -translate-y-1/2 p-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            aria-label="Cerrar anuncio"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  );
}
