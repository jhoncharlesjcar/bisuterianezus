// features/studio/lib/sanitizer.ts

/**
 * Undoes HTML entity escaping. Older versions escaped Studio text before saving it, and
 * React escapes again when rendering, so visitors saw "&amp;" and links with "&" broke.
 * Each publish escaped once more ("&amp;amp;"), so this decodes until the text is stable.
 */
export function decodeEntities(str: string): string {
  let current = str
  for (let i = 0; i < 6; i++) {
    const next = current
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&quot;/g, '"')
      .replace(/&#x27;|&#39;/g, "'")
      .replace(/&amp;/g, "&")
    if (next === current) break
    current = next
  }
  return current
}

/**
 * Makes a string safe to store and render. React already escapes text when rendering, so
 * the text is kept as typed (accents, "&", quotes); only markup and script URLs are removed:
 * HTML tags (which also removes inline handlers), stray angle brackets and
 * javascript:/vbscript:/data:text/html URLs.
 * Idempotent: sanitizing twice gives the same result.
 */
export function sanitizeString(str: string): string {
  if (!str) return str
  return decodeEntities(str)
    .replace(/<[^>]*>/g, "")
    .replace(/[<>]/g, "")
    .replace(/^\s*(javascript|vbscript)\s*:/i, "")
    .replace(/^\s*data\s*:\s*text\/html/i, "")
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
