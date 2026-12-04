import { ShopPage, shopMetadata } from "@/app/tienda/shop-page"

export const revalidate = 60 // ISR: revalidate every 60 seconds

export const metadata = shopMetadata("collares")

export default function CollaresPage() {
  return <ShopPage category="collares" />
}
