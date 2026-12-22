import { describe, expect, it } from "vitest"
import { upcomingCarterasProducts, isUpcomingPiece } from "@/lib/constants"
import { complementaryPieces, groupProductCards } from "@/lib/product-presentation"
import { DEFAULT_STUDIO_CONFIG, retireSampleCampaign } from "@/features/studio/lib/config-defaults"
import { maxQuantityFor } from "@/lib/cart-utils"

describe("Storefront purchase safeguards", () => {
  const piece = { ...upcomingCarterasProducts[0], id: "published", image_url: "/images/bag.jpg", in_stock: true, stock_quantity: 3 }
  const second = { ...piece, id: "other", image_url: "https://res.cloudinary.com/site/image/upload/v1/bag.jpg", stock_quantity: 1 }

  it("recognizes legacy previews even if a saved bag still reports stock", () => {
    expect(upcomingCarterasProducts).toHaveLength(6)
    for (const preview of upcomingCarterasProducts) {
      expect(maxQuantityFor(preview)).toBe(0)
      const legacy = { ...preview, in_stock: true, stock_quantity: 10 }
      expect(isUpcomingPiece(legacy)).toBe(true)
    }
    expect(isUpcomingPiece(piece)).toBe(false)
  })

  it("groups matching photos without combining inventory and prioritizes available references", () => {
    const soldOut = { ...piece, in_stock: false }
    expect(groupProductCards([soldOut, second])).toEqual([[second, soldOut]])
    const distinct = { ...second, id: "third", price: 200 }
    expect(complementaryPieces(piece, [second, distinct])).toEqual([distinct])
    expect(groupProductCards([piece, { ...second, has_variants: true }])).toHaveLength(2)
    expect(groupProductCards([piece, { ...second, image_url: "/images/detail.jpg" }])).toHaveLength(2)
  })

  it("replaces the old generic offer and preserves targeted campaigns", () => {
    const hero = DEFAULT_STUDIO_CONFIG.hero
    const sample = { ...hero.slides[0], title: "Hasta el -40% en\nestilos seleccionados*" }
    const campaign = { ...sample, ctaHref: "/tienda?category=ofertas" }
    const result = retireSampleCampaign({ ...hero, slides: [sample, campaign] })
    expect(result.slides[0].title).not.toContain("40%")
    expect(result.slides[1]).toEqual(campaign)
  })
})
