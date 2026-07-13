/**
 * Security utilities for inputs and API validations in Nezus.
 */

/**
 * Sanitizes a free-text search query, removing characters that could break PostgREST queries
 * or inject unexpected conditions (like delimiters, logical operators, and brackets).
 */
export function sanitizeSearchQuery(query: string): string {
  if (!query) return "";
  // Keep only alphanumeric characters, spaces, accents, hyphens, and underscores.
  // This effectively strips out commas, dots, colons, parentheses, brackets, and quotes.
  return query.replace(/[^a-zA-Z0-9\sñáéíóúÁÉÍÓÚüÜ_-]/g, "").trim();
}

/**
 * Validates if the request payload size is within limits based on Content-Length header.
 * Defaults to 256KB to protect API handlers from denial of service or out of memory errors.
 */
export function checkPayloadSize(request: Request, maxBytes: number = 256 * 1024): boolean {
  const contentLength = request.headers.get("content-length");
  if (contentLength) {
    const bytes = parseInt(contentLength, 10);
    if (!isNaN(bytes) && bytes > maxBytes) {
      return false;
    }
  }
  return true;
}
