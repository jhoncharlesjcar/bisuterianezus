// features/studio/lib/config-defaults.ts
// Default Studio configuration — mirrors the current hardcoded design

import type { StudioConfig } from '../types/studio.types'
import type { SectionId, SectionsConfig } from '../types/section.types'

const DEFAULT_SECTION_ORDER: SectionId[] = [
  'hero',
  'collections',
  'about',
  'lookbook',
  'promotions',
  'videoCommerce',
  'products',
  'testimonials',
  'newsletter',
  'footer',
]

/** Keys persisted one row each in studio_config / studio_drafts. */
export const STUDIO_CONFIG_KEYS: (keyof StudioConfig)[] = ['theme', 'header', 'hero', 'categories', 'promotions', 'sections', 'motion', 'seo', 'footer', 'analytics']

export const DEFAULT_STUDIO_CONFIG: StudioConfig = {
  theme: {
    colors: {
      primary:    '#D4AF37',
      secondary:  '#1a1a1a',
      accent:     '#C9A84C',
      background: '#ffffff',
      foreground: '#0a0a0a',
      muted:      '#f5f5f5',
      border:     '#e5e5e5',
    },
    typography: {
      fontSerif: 'NovareseStd',
      fontSans:  'NovareseStd',
      scaleBase: 16,
    },
    spacing: {
      base:           4,
      containerMax:   '1440px',
      sectionPaddingY:'6rem',
    },
    radius: {
      sm:   '0px',
      md:   '0px',
      lg:   '0px',
      full: '9999px',
    },
    animation: {
      durationBase: '0.4s',
      easeLuxury:   'cubic-bezier(0.16, 1, 0.3, 1)',
    },
  },

  header: {
    height:         '72px',
    sticky:         true,
    transparent:    true,
    glassEffect:    true,
    blurAmount:     '12px',
    showSearch:     true,
    showWishlist:   true,
    showCart:       true,
    showUser:       true,
    showClubNezus:  true,
    logoSize:       'md',
    padding:        '0 2rem',
  },

  hero: {
    slides: [
      {
        id:           'slide-1',
        image:        'https://res.cloudinary.com/dn36m0jer/video/upload/f_auto,q_auto/v1771803952/nezus/videos/Generate_a_video_202602212203.mp4',
        title:        'Hasta el -40% en\nestilos seleccionados*',
        subtitle:     'Rebajas de Temporada',
        ctaText:      'Comprar ahora',
        ctaHref:      '/tienda',
        textPosition: 'left',
        overlayOpacity: 0.35,
      },
      {
        id:           'slide-2',
        image:        'https://res.cloudinary.com/dn36m0jer/video/upload/f_auto,q_auto/v1771803957/nezus/videos/Generate_a_video_202602212221.mp4',
        title:        'Siente el resplandor de la luz',
        subtitle:     'Siente el resplandor de la luz',
        ctaText:      'Comprar ahora',
        ctaHref:      '/tienda',
        textPosition: 'left',
        overlayOpacity: 0.35,
      },
      {
        id:           'slide-3',
        image:        'https://res.cloudinary.com/dn36m0jer/video/upload/f_auto,q_auto/v1771803955/nezus/videos/Generate_a_video_202602212208.mp4',
        title:        'Tradición y Diseño\nNezus Colección',
        subtitle:     'Tradición y Diseño',
        ctaText:      'Explorar Colección',
        ctaHref:      '/tienda',
        textPosition: 'left',
        overlayOpacity: 0.35,
      },
    ],
    autoplay:           true,
    autoplayDelay:      8500,
    transitionDuration: 1800,
    transitionType:     'fade',
    parallaxEnabled:    true,
    height:             '100vh',
  },

  sections: {
    sections: DEFAULT_SECTION_ORDER.map((id, index) => ({
      id,
      visible:         true,
      order:           index,
      title:           undefined,
      subtitle:        undefined,
      background:      undefined,
      paddingTop:      undefined,
      paddingBottom:   undefined,
    })),
  },

  motion: {
    enabled:        true,
    reducedMotion:  true,
    defaultDuration: 0.8,
    defaultDelay:    0,
    defaultEase:    'luxury',
    scrollTrigger:  true,
    hoverEnabled:   true,
    staggerDelay:   0.1,
  },

  seo: {
    siteName:        'Nezus Bisutería',
    siteDescription: 'Accesorios de bisutería fina artesanal. Diseños exclusivos que expresan tu estilo único y la sofisticación de la joyería peruana.',
    defaultOgImage:  'https://res.cloudinary.com/dn36m0jer/image/upload/v1771386096/nezus/products/img-20251121-wa0240.jpg',
    twitterHandle:   '@nezusbisuteria',
    canonicalDomain: 'https://nezusbisuteria.com',
    keywords:        'bisutería, joyas artesanales, accesorios mujer, nezus, joyería peruana, collares, aretes, pulseras, bisutería fina',
    jsonLdOrganization: true,
    jsonLdProduct:   true,
    robotsTxt:       'User-agent: *\nAllow: /\nSitemap: https://nezusbisuteria.com/sitemap.xml',
    pages:           [],
  },

  footer: {
    showNewsletter: true,
    slogan: 'Elevando la esencia de la mujer peruana con piezas que combinan tradición, modernidad y un brillo inigualable.',
    showSocials: true,
    copyrightText: '© 2026 Nezus Bisutería. Todos los derechos reservados.',
    background: 'black',
    textAlignment: 'left',
  },

  categories: {
    // BUG-10 FIX: empty array → system uses is_featured flag from Supabase
    featuredIds: [],
  },

  promotions: {
    promotions: [
      {
        id: "main",
        title: "20% en Colección Estelar",
        subtitle: "Cortesía de Temporada",
        description: "Eleva tu magnetismo. Descuento aplicable directamente en las piezas exclusivas de la colección.",
        link: "/tienda?category=coleccion-estelar",
        image_url: "https://res.cloudinary.com/dn36m0jer/image/upload/v1771386099/nezus/products/img-20251121-wa0243.jpg",
        countdown_date: "2026-12-31T23:59:59-05:00",
        show_countdown: false
      },
      {
        id: "promo2",
        title: "Envío Gratuito",
        subtitle: "Cortesía de Nezus",
        description: "En seleccion de piezas sobre S/100",
        link: "/tienda?category=elegancia-nocturna",
        image_url: "https://res.cloudinary.com/dn36m0jer/image/upload/v1771386111/nezus/products/img-20251121-wa0252.jpg",
        show_countdown: false
      },
      {
        id: "promo3",
        title: "Edición Limitada",
        subtitle: "Colecciones Efímeras",
        description: "Curaduría de accesorios exclusivos",
        link: "/tienda?category=edicion-limitada",
        image_url: "https://res.cloudinary.com/dn36m0jer/image/upload/v1771386092/nezus/products/christmas-tree-earrings-1.jpg",
        show_countdown: false
      }
    ]
  },

  analytics: {
    googleAnalyticsId: '',
    facebookPixelId: '',
    googleTagManagerId: '',
    tiktokPixelId: '',
    hotjarId: '',
    enabled: false,
  },
}

/**
 * Configs published before a section existed don't list it, which hides it from the
 * Studio (can't reorder/hide) while the storefront still needs it. Insert any missing
 * section right after its predecessor in the default order.
 */
export function withAllSections(config: SectionsConfig): SectionsConfig {
  const list = [...(config?.sections ?? [])].sort((a, b) => a.order - b.order)
  for (const id of DEFAULT_SECTION_ORDER) {
    if (list.some((s) => s.id === id)) continue
    const prevIds = DEFAULT_SECTION_ORDER.slice(0, DEFAULT_SECTION_ORDER.indexOf(id))
    const insertAt = list.reduce((pos, s, i) => (prevIds.includes(s.id) ? i + 1 : pos), 0)
    list.splice(insertAt, 0, { id, visible: true, order: 0 })
  }
  return { sections: list.map((s, i) => ({ ...s, order: i })) }
}
