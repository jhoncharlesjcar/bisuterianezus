"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useSiteConfig } from "@/hooks/use-site-config";
import { getShippingRules, formatThreshold } from "@/lib/store-settings";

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

  const defaultMessages = [
    `Envíos gratis a todo el Perú desde ${formatThreshold(getShippingRules(config).freeShippingThreshold)}`,
    "Pago Seguro y Confirmaciones Directas vía WhatsApp",
    "Asesoría personalizada por WhatsApp",
  ];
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
                <span className="max-w-70 sm:max-w-none block opacity-90">{messages[msgIndex]}</span>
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
