import type { Product } from "./types"

// A local image and its Cloudinary copy can share a filename. Group visually
// identical cards, preserving the actual IDs, URLs and independent stock.
function presentationKey(product: Product) {
  const file = product.image_url?.split(/[?#]/)[0].split("/").pop()
  if (!file || product.has_variants) return product.id
  return JSON.stringify([
    product.category_id, product.name.trim().toLowerCase(), file,
    product.price, product.compare_at_price, product.details ?? {},
  ])
}

export function groupProductCards(products: Product[]) {
  const groups = new Map<string, Product[]>()
  for (const product of products) {
    const key = presentationKey(product)
    const group = groups.get(key)
    if (!group) groups.set(key, [product])
    else if (!group[0].in_stock && product.in_stock) group.unshift(product)
    else group.push(product)
  }
  return Array.from(groups.values())
}

export function productReference(product: Product) {
  return product.sku?.trim() || product.id.slice(0, 8).toUpperCase()
}

export function complementaryPieces(product: Product, candidates: Product[]) {
  return groupProductCards(candidates)
    .map(([first]) => first)
    .filter(piece => piece.id !== product.id && presentationKey(piece) !== presentationKey(product))
    .slice(0, 8)
}
