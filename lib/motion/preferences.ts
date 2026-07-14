import { MotionConfig } from "./types";

export class MotionPreferences {
  private static isClient = typeof window !== "undefined";

  public static getPreferences(): MotionConfig {
    if (!this.isClient) {
      return {
        enabled: true,
        reducedMotion: false,
        isTouch: false,
        isLowEnd: false,
      };
    }

    const reducedQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const reducedMotion = reducedQuery.matches;

    // Standard touch device check
    const isTouch =
      "ontouchstart" in window ||
      navigator.maxTouchPoints > 0 ||
      (navigator as any).msMaxTouchPoints > 0;

    // Simple heuristical check for older/low-end devices (e.g. low CPU cores)
    const hardwareConcurrency = navigator.hardwareConcurrency || 4;
    const deviceMemory = (navigator as any).deviceMemory || 4; // API not supported in all browsers
    const isLowEnd = hardwareConcurrency < 4 || deviceMemory < 4;

    // Enable motion by default if not prefers-reduced-motion
    const enabled = !reducedMotion;

    return {
      enabled,
      reducedMotion,
      isTouch,
      isLowEnd,
    };
  }

  public static onReducedMotionChange(callback: (reduced: boolean) => void): () => void {
    if (!this.isClient) return () => {};

    const reducedQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const handler = (e: MediaQueryListEvent) => {
      callback(e.matches);
    };

    // Modern browsers support addEventListener on MediaQueryList
    if (reducedQuery.addEventListener) {
      reducedQuery.addEventListener("change", handler);
      return () => reducedQuery.removeEventListener("change", handler);
    } else {
      // Fallback for older browsers
      reducedQuery.addListener(handler);
      return () => reducedQuery.removeListener(handler);
    }
  }
}
