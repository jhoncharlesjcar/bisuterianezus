import type React from "react"
import type { Metadata } from "next"
import { Playfair_Display, Inter } from "next/font/google"
import { Analytics } from "@vercel/analytics/next"
import { Toaster } from "sonner"
import { Providers } from "@/components/layout/providers"
import { PageTransition } from "@/components/animations/page-transition"
import { ThemeProvider } from "@/components/theme-provider"
import { Footer } from "@/components/layout/footer"
import { MarketingPopup } from "@/components/layout/marketing-popup"
import "./globals.css"

const playfair = Playfair_Display({ subsets: ["latin"], variable: "--font-serif" })
const inter = Inter({ subsets: ["latin"], variable: "--font-sans" })

export const metadata: Metadata = {
  metadataBase: new URL("https://nezusbisuteria.com"),
  title: {
    default: "Nezus Bisutería | Accesorios de Bisutería Fina",
    template: "%s | Nezus Bisutería",
  },
  description:
    "Bisutería Nezus - Una empresa comprometida con la belleza y el estilo, ofreciendo accesorios de bisutería fina artesanal con los más altos estándares de calidad. Envíos a todo Perú.",
  keywords: ["bisutería", "aretes", "collares", "pulseras", "joyería artesanal", "Perú", "accesorios"],
  authors: [{ name: "Nezus Bisutería" }],
  creator: "Nezus Bisutería",
  openGraph: {
    type: "website",
    locale: "es_PE",
    url: "https://nezusbisuteria.com",
    siteName: "Nezus Bisutería",
    title: "Nezus Bisutería | Accesorios de Bisutería Fina",
    description: "Descubre nuestra colección de bisutería artesanal única. Aretes, collares y pulseras hechos con amor.",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "Nezus Bisutería",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Nezus Bisutería | Accesorios de Bisutería Fina",
    description: "Descubre nuestra colección de bisutería artesanal única.",
    images: ["/og-image.jpg"],
  },
  robots: {
    index: true,
    follow: true,
  },
  icons: {
    icon: "/icon.png",
    apple: "/apple-icon.png",
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="es" className="scroll-smooth" suppressHydrationWarning>
      <body suppressHydrationWarning className={`${inter.variable} ${playfair.variable} font-sans bg-[#050505] text-white selection:bg-amber-500/30 selection:text-amber-200`}>
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem
          disableTransitionOnChange
        >
          <Providers>
            <PageTransition>
              {children}
            </PageTransition>
            <Footer />
            <MarketingPopup />
            <Toaster position="top-center" richColors />
            <Analytics />
          </Providers>
        </ThemeProvider>
      </body>
    </html>
  )
}
