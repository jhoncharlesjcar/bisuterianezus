import { ShopPage, shopMetadata } from "@/app/tienda/shop-page"

export const revalidate = 60 // ISR: revalidate every 60 seconds

export const metadata = shopMetadata("aretes")

export default function AretesPage() {
  return <ShopPage category="aretes" />
}
