import { ShopPage, shopMetadata } from "./shop-page"

export const revalidate = 60 // ISR: revalidate every 60 seconds

export const metadata = shopMetadata("tienda")

export default function TiendaPage() {
  return <ShopPage />
}
