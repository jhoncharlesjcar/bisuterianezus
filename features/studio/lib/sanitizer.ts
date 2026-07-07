// features/studio/lib/sanitizer.ts

/**
 * Sanitizes a single string to mitigate Stored XSS attacks,
 * stripping `<script>` tags, inline event handlers, and javascript: protocols.
 */
export function sanitizeString(str: string): string {
  if (!str) return str;
  let clean = str;
  // 1. Remove script tags completely
  clean = clean.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');
  // 2. Remove inline event handlers (e.g., onload, onerror, onclick)
  clean = clean.replace(/on\w+\s*=\s*(['"][^'"]*['"]|[^\s>]*)/gi, '');
  // 3. Remove javascript: protocol
  clean = clean.replace(/javascript:/gi, '');
  return clean;
}

/**
 * Recursively sanitizes any value (object, array, string) by applying string sanitization.
 */
export function sanitizeObject<T>(val: T): T {
  if (val === null || val === undefined) {
    return val;
  }
  if (typeof val === 'string') {
    return sanitizeString(val) as unknown as T;
  }
  if (Array.isArray(val)) {
    return val.map((item) => sanitizeObject(item)) as unknown as T;
  }
  if (typeof val === 'object') {
    const res: Record<string, any> = {};
    for (const key in val) {
      if (Object.prototype.hasOwnProperty.call(val, key)) {
        res[key] = sanitizeObject((val as Record<string, any>)[key]);
      }
    }
    return res as unknown as T;
  }
  return val;
}
