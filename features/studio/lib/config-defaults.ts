// features/studio/lib/config-defaults.ts
// Default Studio configuration — mirrors the current hardcoded design

import type { StudioConfig } from '../types/studio.types'
import type { SectionId } from '../types/section.types'

const DEFAULT_SECTION_ORDER: SectionId[] = [
  'hero',
  'collections',
  'about',
  'lookbook',
  'promotions',
  'products',
  'testimonials',
  'newsletter',
  'footer',
]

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
    siteDescription: 'Accesorios de bisutería fina artesanal. Diseños exclusivos que expresan tu estilo único.',
    defaultOgImage:  '/og-image.jpg',
    twitterHandle:   '@nezusbisuteria',
    pages:           [],
  },

  footer: {
    showNewsletter: true,
    slogan: 'Elevando la esencia de la mujer peruana con piezas que combinan tradición, modernidad y un brillo inigualable.',
    showSocials: true,
    copyrightText: '© 2026 Nezus Bisutería. Todos los derechos reservados.',
    contactPhone: '+51935128673',
    contactEmail: 'bisuterianezus@gmail.com',
    contactAddress: 'Jr. José Gálvez 444 stand N°25 Magdalena del Mar, Lima, Perú',
    background: 'black',
    textAlignment: 'left',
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
