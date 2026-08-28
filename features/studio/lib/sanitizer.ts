// features/studio/lib/sanitizer.ts

/**
 * Sanitizes a single string to mitigate Stored XSS attacks,
 * stripping `<script>` tags, inline event handlers, and javascript: protocols.
 */
export function sanitizeString(str: string): string {
  if (!str) return str;
  // Proper HTML entity escaping is much safer than regex replacing tags
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#x27;");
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
