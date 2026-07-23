import type React from "react"
import type { Metadata } from "next"
import { Analytics } from "@vercel/analytics/next"
import { Toaster } from "sonner"
import { Providers } from "@/components/layout/providers"
import { PageTransition } from "@/components/animations/page-transition"
import { ThemeProvider } from "@/components/theme-provider"
import { Footer } from "@/components/layout/footer"
import { MarketingPopup } from "@/components/layout/marketing-popup"
import { DomGuard } from "@/components/layout/dom-guard"
import "./globals.css"
import { getPublishedConfig } from "@/lib/studio-config-server"
import { generateCSSVariables } from "@/features/studio/lib/css-variables"
import { StudioPreviewProvider } from "@/features/studio/components/shell/studio-preview-provider"
import { AnalyticsScripts } from "@/components/layout/analytics-scripts"
import { MotionProvider } from "@/lib/motion/motion-context"
import type { Viewport } from "next"

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
}

export async function generateMetadata(): Promise<Metadata> {
  const config = await getPublishedConfig()
  const seo = config.seo

  const siteName = seo?.siteName || "Nezus Bisutería"
  const siteDesc = seo?.siteDescription || "Bisutería Nezus - Accesorios de bisutería fina artesanal"
  const ogImg = seo?.defaultOgImage || "/og-image.jpg"

  return {
    metadataBase: new URL("https://nezusbisuteria.com"),
    title: {
      default: `${siteName} | Accesorios de Bisutería Fina`,
      template: `%s | ${siteName}`,
    },
    description: siteDesc,
    keywords: ["bisutería", "aretes", "collares", "pulseras", "joyería artesanal", "Perú", "accesorios"],
    openGraph: {
      type: "website",
      locale: "es_PE",
      url: "https://nezusbisuteria.com",
      siteName: siteName,
      title: `${siteName} | Accesorios de Bisutería Fina`,
      description: siteDesc,
      images: [{ url: ogImg }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${siteName} | Accesorios de Bisutería Fina`,
      description: siteDesc,
      images: [ogImg],
      creator: seo?.twitterHandle,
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
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const config = await getPublishedConfig()
  const cssVariables = generateCSSVariables(config)

  return (
    <html lang="es" suppressHydrationWarning>
      <head>
        <style id="nezus-studio-tokens" dangerouslySetInnerHTML={{ __html: cssVariables }} />
      </head>
      <body suppressHydrationWarning className="bg-white text-black selection:bg-pink-200 selection:text-pink-900 font-(family-name:--studio-font-sans)">
        <DomGuard />
        <StudioPreviewProvider initialConfig={config}>
          <ThemeProvider
            attribute="class"
            defaultTheme="light"
            enableSystem
            disableTransitionOnChange
          >
            <Providers>
              <MotionProvider>
                <AnalyticsScripts />
                <PageTransition>
                  {children}
                </PageTransition>
                <Footer />
                <MarketingPopup />
                <Toaster position="top-center" richColors />
                <Analytics />
              </MotionProvider>
            </Providers>
          </ThemeProvider>
        </StudioPreviewProvider>
      </body>
    </html>
  )
}
