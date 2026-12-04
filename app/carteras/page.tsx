import { ShopPage, shopMetadata } from "@/app/tienda/shop-page"

export const revalidate = 60 // ISR: revalidate every 60 seconds

export const metadata = shopMetadata("carteras")

export default function CarterasPage() {
  return <ShopPage category="carteras" />
}
