"use client";

import React, { createContext, useEffect, useState } from "react";
import { NezusMotionEngine } from "./motion-engine";
import { MotionConfig } from "./types";
import { MotionPreferences } from "./preferences";
import { usePathname } from "next/navigation";

export const MotionContext = createContext<{
  config: MotionConfig;
  engine: NezusMotionEngine;
} | null>(null);

export const MotionProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [config, setConfig] = useState<MotionConfig>(() => MotionPreferences.getPreferences());
  const [engine] = useState(() => NezusMotionEngine.getInstance());
  
  // App router hook checks for route updates
  const pathname = usePathname();

  useEffect(() => {
    let isMounted = true;
    let tickHandler: ((time: number) => void) | null = null;

    const setupRuntimes = async () => {
      // Dynamic imports prevent SSR rendering exceptions on server builds
      const { default: gsap } = await import("gsap");
      const { ScrollTrigger } = await import("gsap/ScrollTrigger");

      gsap.registerPlugin(ScrollTrigger);

      // Initialize the Motion Engine (which setups Lenis internally)
      await engine.init({
        reducedMotion: config.reducedMotion,
        smoothTouch: false,
      });

      if (!isMounted) return;

      const lenisInstance = engine.scroll?.getDriverInstance();

      if (lenisInstance) {
        // Sync Lenis physical frames with GSAP ticker loop (official Darkroom & GreenSock recipe)
        tickHandler = (time: number) => {
          lenisInstance.raf(time * 1000);
        };
        
        gsap.ticker.add(tickHandler);

        // Update ScrollTrigger calculations when scroll happens
        lenisInstance.on("scroll", () => {
          ScrollTrigger.update();
        });
      }
    };

    setupRuntimes();

    // Listen for OS level prefers-reduced-motion updates dynamically
    const unsubscribeReducedMotion = MotionPreferences.onReducedMotionChange((reduced) => {
      setConfig((prev) => ({
        ...prev,
        reducedMotion: reduced,
        enabled: !reduced,
      }));
      // Soft page reload ensures smooth scroll handles are completely unbound
      if (typeof window !== "undefined") {
        window.location.reload();
      }
    });

    return () => {
      isMounted = false;
      unsubscribeReducedMotion();
      
      if (tickHandler) {
        import("gsap").then(({ default: gsap }) => {
          if (tickHandler) gsap.ticker.remove(tickHandler);
        });
      }

      engine.destroy();
    };
  }, [engine, config.reducedMotion]);

  // Recalibrate layouts and trigger recalculations on route transitions
  useEffect(() => {
    const isStudioPreview = typeof window !== "undefined" && window.location.search.includes("studio_preview=true");
    if (pathname?.startsWith("/admin") || isStudioPreview) {
      engine.scroll?.stop();
    } else {
      engine.scroll?.start();
    }

    const timer = setTimeout(() => {
      engine.refresh();
      import("gsap/ScrollTrigger").then(({ ScrollTrigger }) => {
        ScrollTrigger.refresh();
      });
    }, 150);

    return () => clearTimeout(timer);
  }, [pathname, engine]);

  return (
    <MotionContext.Provider value={{ config, engine }}>
      {children}
    </MotionContext.Provider>
  );
};
