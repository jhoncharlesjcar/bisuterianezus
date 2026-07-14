"use client";

import { useContext, useEffect, useRef } from "react";
import { MotionContext } from "./motion-context";
import { ScrollEventData, ScrollToOptions } from "./types";

export function useMotion() {
  const context = useContext(MotionContext);
  if (!context) {
    throw new Error("useMotion must be used within a MotionProvider");
  }
  return context;
}

export function useMotionPreference() {
  const { config } = useMotion();
  return config;
}

export function useEditorialScroll(
  onScroll?: (data: ScrollEventData) => void,
  deps: any[] = []
) {
  const { engine } = useMotion();

  useEffect(() => {
    if (!onScroll || !engine.scroll) return;

    const scrollHandler = (data: any) => {
      onScroll({
        scroll: data.scroll ?? 0,
        limit: data.limit ?? 0,
        velocity: data.velocity ?? 0,
        direction: data.direction ?? 1,
        progress: data.progress ?? 0,
      });
    };

    engine.scroll.on("scroll", scrollHandler);

    return () => {
      engine.scroll?.off("scroll", scrollHandler);
    };
  }, [engine, onScroll, ...deps]);

  return {
    scrollTo: (target: string | HTMLElement | number, options?: ScrollToOptions) => {
      engine.scrollTo(target, options);
    },
    stop: () => engine.stop(),
    start: () => engine.start(),
    refresh: () => engine.refresh(),
  };
}

export function useSectionReveal(
  config: {
    trigger: string | HTMLElement | null;
    start?: string;
    duration?: number;
    delay?: number;
    y?: number;
    stagger?: number;
  },
  deps: any[] = []
) {
  const { config: motionConfig } = useMotion();
  const revealRef = useRef<any>(null);

  useEffect(() => {
    if (!motionConfig.enabled || !config.trigger) return;

    let triggerElement = config.trigger;
    let animInstance: any = null;

    const setupReveal = async () => {
      const { default: gsap } = await import("gsap");
      const { ScrollTrigger } = await import("gsap/ScrollTrigger");

      gsap.registerPlugin(ScrollTrigger);

      // Select inner items if stagger is requested, else animate target directly
      const targets = config.stagger 
        ? (triggerElement instanceof HTMLElement ? triggerElement.children : `${config.trigger} > *`)
        : triggerElement;

      animInstance = gsap.from(targets, {
        opacity: 0,
        y: config.y ?? 20,
        duration: config.duration ?? 1.2,
        delay: config.delay ?? 0,
        stagger: config.stagger ?? 0,
        ease: "power3.out",
        scrollTrigger: {
          trigger: triggerElement as any,
          start: config.start ?? "top 85%",
          toggleActions: "play none none reverse",
        },
      });
    };

    setupReveal();

    return () => {
      if (animInstance) {
        animInstance.kill();
      }
    };
  }, [motionConfig.enabled, config.trigger, ...deps]);

  return revealRef;
}
