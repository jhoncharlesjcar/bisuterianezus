import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Mis favoritos",
  description: "Las piezas Nezus que guardaste.",
  robots: { index: false, follow: true },
}

export default function FavoritosLayout({ children }: { children: React.ReactNode }) {
  return children
}
