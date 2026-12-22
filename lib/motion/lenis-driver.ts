import { ScrollRuntime, ScrollOptions, ScrollEventData, ScrollToOptions } from "./types";

export class LenisDriver implements ScrollRuntime {
  private lenis: any = null;
  private isClient = typeof window !== "undefined";
  // Track registered listeners locally in case they are bound before Lenis is ready
  private listeners: Map<string, Set<(data: any) => void>> = new Map();

  public async init(options?: ScrollOptions): Promise<void> {
    if (!this.isClient) return;

    // Dynamic import to prevent SSR errors
    const LenisModule = await import("lenis");
    const Lenis = LenisModule.default || LenisModule;

    const reducedMotion = options?.reducedMotion ?? false;

    // If reduced motion is requested, do not run smooth scrolling
    if (reducedMotion) {
      return;
    }

    this.lenis = new (Lenis as any)({
      // Leave wheel and trackpad input to the browser, even inside dialogs.
      smoothWheel: false,
      duration: 1.4,
      // Luxury Bezier-like curve: cubic-bezier(0.25, 1, 0.3, 1)
      easing: (t: number) => {
        // Approximates cubic-bezier(0.25, 1, 0.3, 1) desaceleración suave
        return 1 - Math.pow(1 - t, 4);
      },
      infinite: false,
      syncTouch: options?.smoothTouch ?? false,
      autoPrevent: false,
    });

    // Register any queued listeners
    this.listeners.forEach((callbacks, event) => {
      callbacks.forEach((cb) => {
        this.lenis?.on(event, cb);
      });
    });
  }

  public destroy(): void {
    if (this.lenis) {
      this.lenis.destroy();
      this.lenis = null;
    }
    this.listeners.clear();
  }

  public stop(): void {
    this.lenis?.stop();
  }

  public start(): void {
    this.lenis?.start();
  }

  public scrollTo(target: string | HTMLElement | number, options?: ScrollToOptions): void {
    this.lenis?.scrollTo(target, {
      offset: options?.offset ?? 0,
      duration: options?.duration ?? 1.4,
      immediate: options?.immediate ?? false,
    });
  }

  public getScrollPosition(): { x: number; y: number } {
    if (!this.lenis) return { x: 0, y: 0 };
    return {
      x: this.lenis.scrollX ?? 0,
      y: this.lenis.scroll ?? 0,
    };
  }

  public on(event: "scroll" | "scrollStart" | "scrollEnd", callback: (data: ScrollEventData) => void): void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event)?.add(callback);

    // If Lenis is already initialized, bind it immediately
    if (this.lenis) {
      this.lenis.on(event, callback);
    }
  }

  public off(event: "scroll" | "scrollStart" | "scrollEnd", callback: (data: ScrollEventData) => void): void {
    this.listeners.get(event)?.delete(callback);

    if (this.lenis) {
      this.lenis.off(event, callback);
    }
  }

  public refresh(): void {
    // Lenis handles resizing automatically, but we can force it
    this.lenis?.resize();
  }

  public getDriverInstance(): any {
    return this.lenis;
  }
}
