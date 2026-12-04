/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    ignoreBuildErrors: false,
  },
  images: {
    formats: ['image/avif', 'image/webp'],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
      {
        protocol: 'https',
        hostname: '*.supabase.co',
      },
      {
        protocol: 'https',
        hostname: 'res.cloudinary.com',
      },
    ],
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-Frame-Options',
            value: 'SAMEORIGIN',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
          {
            key: 'X-DNS-Prefetch-Control',
            value: 'on',
          },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=()',
          },
          // S3b: Strict Transport Security (HSTS) — forzar HTTPS
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains; preload',
          },
          // S3: Content Security Policy
          {
            key: 'Content-Security-Policy',
            value: [
              "default-src 'self'",
              `script-src 'self' 'unsafe-inline' ${process.env.NODE_ENV === 'development' ? "'unsafe-eval'" : ""} https://va.vercel-scripts.com https://www.googletagmanager.com https://www.google-analytics.com https://connect.facebook.net https://analytics.tiktok.com https://api.micuentaweb.pe https://*.micuentaweb.pe`,
              "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://api.micuentaweb.pe https://*.micuentaweb.pe",
              "img-src 'self' data: blob: https://res.cloudinary.com https://*.supabase.co https://images.unsplash.com https://*.tiktok.com https://*.instagram.com https://*.youtube.com https://*.ytimg.com https://connect.facebook.net https://api.micuentaweb.pe https://*.micuentaweb.pe",
              "font-src 'self' https://fonts.gstatic.com https://api.micuentaweb.pe https://*.micuentaweb.pe",
              "connect-src 'self' https://*.supabase.co https://res.cloudinary.com https://va.vercel-scripts.com https://vitals.vercel-insights.com https://www.google-analytics.com https://stats.g.doubleclick.net https://connect.facebook.net https://api.micuentaweb.pe https://*.micuentaweb.pe",
              "media-src 'self' https://res.cloudinary.com",
              "frame-src 'self' https://www.openstreetmap.org https://www.google.com https://*.google.com https://www.tiktok.com https://*.tiktok.com https://www.instagram.com https://*.instagram.com https://www.youtube.com https://*.youtube.com https://*.youtube-nocookie.com https://api.micuentaweb.pe https://*.micuentaweb.pe",
              "frame-ancestors 'self'",
              "base-uri 'self'",
              "form-action 'self'",
            ].join('; '),
          },
          // S8: Explicit CORS — same-origin only for API routes
          {
            key: 'X-Permitted-Cross-Domain-Policies',
            value: 'none',
          },
        ],
      },
    ]
  },
}

export default nextConfig
