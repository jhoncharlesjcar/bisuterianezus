import { ScrollRuntime, ScrollOptions, ScrollToOptions, ScrollEventData } from "./types";
import { LenisDriver } from "./lenis-driver";
import { MotionPreferences } from "./preferences";

export class NezusMotionEngine {
  private static instance: NezusMotionEngine | null = null;
  private scrollDriver: ScrollRuntime | null = null;
  private isClient = typeof window !== "undefined";

  private constructor() {
    if (this.isClient) {
      this.scrollDriver = new LenisDriver();
    }
  }

  public static getInstance(): NezusMotionEngine {
    if (!NezusMotionEngine.instance) {
      NezusMotionEngine.instance = new NezusMotionEngine();
    }
    return NezusMotionEngine.instance;
  }

  public async init(options?: ScrollOptions): Promise<void> {
    if (!this.scrollDriver) return;

    const prefs = MotionPreferences.getPreferences();
    
    // Automatically respect prefers-reduced-motion
    const configOptions: ScrollOptions = {
      reducedMotion: prefs.reducedMotion,
      smoothTouch: options?.smoothTouch ?? false,
      ...options,
    };

    await this.scrollDriver.init(configOptions);
  }

  public destroy(): void {
    if (this.scrollDriver) {
      this.scrollDriver.destroy();
    }
  }

  public get scroll(): ScrollRuntime | null {
    return this.scrollDriver;
  }

  // Quick helper methods to avoid importing scrollDriver directly
  public stop(): void {
    this.scrollDriver?.stop();
  }

  public start(): void {
    this.scrollDriver?.start();
  }

  public scrollTo(target: string | HTMLElement | number, options?: ScrollToOptions): void {
    this.scrollDriver?.scrollTo(target, options);
  }

  public refresh(): void {
    this.scrollDriver?.refresh();
  }
}
