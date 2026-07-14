export interface ScrollEventData {
  scroll: number;
  limit: number;
  velocity: number;
  direction: number; // 1 = down, -1 = up
  progress: number;
}

export interface ScrollToOptions {
  offset?: number;
  duration?: number;
  immediate?: boolean;
}

export interface ScrollOptions {
  lerp?: number;
  smoothTouch?: boolean;
  reducedMotion?: boolean;
}

export interface ScrollRuntime {
  init(options?: ScrollOptions): void;
  destroy(): void;
  stop(): void;
  start(): void;
  scrollTo(target: string | HTMLElement | number, options?: ScrollToOptions): void;
  getScrollPosition(): { x: number; y: number };
  on(event: "scroll" | "scrollStart" | "scrollEnd", callback: (data: ScrollEventData) => void): void;
  off(event: "scroll" | "scrollStart" | "scrollEnd", callback: (data: ScrollEventData) => void): void;
  refresh(): void;
  getDriverInstance(): any;
}

export interface MotionConfig {
  enabled: boolean;
  reducedMotion: boolean;
  isTouch: boolean;
  isLowEnd: boolean;
}
