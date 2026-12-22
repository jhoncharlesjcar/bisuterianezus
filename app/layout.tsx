import { cleanGoogleVerification, resolveSiteUrl } from "@/lib/site-url"
import type React from "react"
import type { Metadata } from "next"
import { Analytics } from "@vercel/analytics/next"
import { Toaster } from "sonner"
import { Providers } from "@/components/layout/providers"
import { PageTransition } from "@/components/animations/page-transition"
import { ThemeProvider } from "@/components/theme-provider"
import { Footer } from "@/components/layout/footer"
import { MarketingPopup } from "@/components/layout/marketing-popup"
import { CookieBanner } from "@/components/layout/cookie-banner"
import { MiniBag } from "@/components/layout/mini-bag"
import { DomGuard } from "@/components/layout/dom-guard"
import "./globals.css"
import "./storefront-motion.css"
import { getPublishedConfig } from "@/lib/studio-config-server"
import { generateCSSVariables } from "@/features/studio/lib/css-variables"
import { StudioPreviewProvider } from "@/features/studio/components/shell/studio-preview-provider"
import { AnalyticsScripts } from "@/components/layout/analytics-scripts"
import { MotionProvider } from "@/lib/motion/motion-context"
import localFont from "next/font/local"
import type { Viewport } from "next"

const euclid = localFont({
  src: [
    { path: "./fonts/euclid/Light.woff2", weight: "300", style: "normal" },
    { path: "./fonts/euclid/Regular.woff2", weight: "400", style: "normal" },
    { path: "./fonts/euclid/Italic.woff2", weight: "400", style: "italic" },
    { path: "./fonts/euclid/Medium.woff2", weight: "500", style: "normal" },
    { path: "./fonts/euclid/SemiBold.woff2", weight: "600", style: "normal" },
    { path: "./fonts/euclid/Bold.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-euclid",
  preload: false,
  display: "swap",
})

const novarese = localFont({
  src: [
    {
      path: "../public/NovareseStd-Book/NovareseStd-Book.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "../public/NovareseStd-BookItalic/NovareseStd-BookItalic.woff2",
      weight: "400",
      style: "italic",
    },
    {
      path: "../public/NovareseStd-Medium/NovareseStd-Medium.woff2",
      weight: "500",
      style: "normal",
    },
  ],
  variable: "--font-novarese",
  display: "swap",
})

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
  const siteDesc = (seo?.siteDescription && seo.siteDescription.length >= 50)
    ? seo.siteDescription
    : "Accesorios de bisutería fina artesanal. Diseños exclusivos que expresan tu estilo único y la sofisticación de la joyería peruana."
  const ogImg = (seo?.defaultOgImage && seo.defaultOgImage !== "/og-image.jpg")
    ? seo.defaultOgImage
    : "https://res.cloudinary.com/dn36m0jer/image/upload/v1771386096/nezus/products/img-20251121-wa0240.jpg"
  // Studio domain if set, else the deployment's real domain (lib/site-url.ts)
  const canonicalUrl = resolveSiteUrl(seo?.canonicalDomain)
  // Studio → SEO → Google Site Verification (Search Console)
  const googleVerification = cleanGoogleVerification(seo?.googleSiteVerification)
  const keywordsList = seo?.keywords
    ? seo.keywords.split(",").map((k: string) => k.trim())
    : ["bisutería", "aretes", "collares", "pulseras", "joyería artesanal", "Perú", "accesorios"]

  return {
    metadataBase: new URL(canonicalUrl),
    title: {
      default: `${siteName} | Accesorios de Bisutería Fina`,
      template: `%s | ${siteName}`,
    },
    description: siteDesc,
    keywords: keywordsList,
    openGraph: {
      type: "website",
      locale: "es_PE",
      url: canonicalUrl,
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
      creator: seo?.twitterHandle || "@nezusbisuteria",
    },
    robots: {
      index: true,
      follow: true,
    },
    ...(googleVerification ? { verification: { google: googleVerification } } : {}),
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
    <html lang="es" suppressHydrationWarning className={`${novarese.variable} ${euclid.variable}`}>
      <head>
        <style id="nezus-studio-tokens" dangerouslySetInnerHTML={{ __html: cssVariables }} />
      </head>
      <body suppressHydrationWarning className="bg-white text-black selection:bg-sand selection:text-black font-sans">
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
                <CookieBanner />
                <MiniBag />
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
