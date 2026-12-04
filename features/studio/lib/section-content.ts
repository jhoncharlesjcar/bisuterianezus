// features/studio/lib/section-content.ts
//
// Content of the home sections edited in the Studio (Secciones → Propiedades). The title and
// subtitle live in SectionConfig; the rest of each section in section.customProps. Every reader
// validates what it finds and falls back to the store's original texts, so an empty or broken
// value never leaves a section blank. Pure helpers: used by the storefront, the Studio panel
// and the tests.

import type { SectionConfig, SectionId } from '../types/section.types'

export const MAX_LOOKBOOK_STORIES = 6
export const MAX_STORY_LINKS = 2
export const MAX_TESTIMONIALS = 12

type Props = Record<string, unknown>

// ---------------------------------------------------------------------------
// Basic readers
// ---------------------------------------------------------------------------

const str = (v: unknown, max = 600): string =>
  typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, max) : ''

/** Paragraphs keep their line breaks */
const text = (v: unknown, max = 1200): string =>
  typeof v === 'string' ? v.replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim().slice(0, max) : ''

const pick = (v: unknown, fallback: string, max?: number) => str(v, max) || fallback

/** A link the store can point to: a page of the site ("/tienda"), an anchor or an https URL */
export function safeHref(v: unknown): string | null {
  const s = str(v, 500)
  if (!s) return null
  if (s.startsWith('/') && !s.startsWith('//')) return s
  if (s.startsWith('#')) return s
  if (/^https:\/\/[^\s/]+\.[^\s]+$/i.test(s)) return s
  return null
}

/**
 * Hosts the site may load images from: the same list as images.remotePatterns in next.config.mjs
 * and img-src in its Content-Security-Policy. An image from anywhere else would break the section.
 */
export const IMAGE_HOSTS = ['res.cloudinary.com', '*.supabase.co', 'images.unsplash.com'] as const

const allowedImageHost = (host: string) =>
  IMAGE_HOSTS.some((h) => (h.startsWith('*.') ? host.endsWith(h.slice(1)) && host.length > h.length - 1 : host === h))

/** An image the site can show: one of its own files ("/images/…") or an https URL on an allowed host */
export function safeImage(v: unknown): string | null {
  const s = str(v, 800)
  if (!s) return null
  if (s.startsWith('/') && !s.startsWith('//')) return s
  try {
    const url = new URL(s)
    return url.protocol === 'https:' && allowedImageHost(url.hostname.toLowerCase()) ? s : null
  } catch {
    return null
  }
}

const props = (section?: Pick<SectionConfig, 'customProps'> | null): Props =>
  section?.customProps && typeof section.customProps === 'object' && !Array.isArray(section.customProps)
    ? (section.customProps as Props)
    : {}

const list = (v: unknown): Props[] =>
  Array.isArray(v) ? v.filter((x): x is Props => !!x && typeof x === 'object' && !Array.isArray(x)) : []

export function findSection(
  sections: SectionConfig[] | undefined | null,
  id: SectionId,
): SectionConfig | undefined {
  return (sections ?? []).find((s) => s.id === id)
}

// ---------------------------------------------------------------------------
// Title and subtitle of each section
// ---------------------------------------------------------------------------

/**
 * Texts the sections show when the Studio leaves the field empty. "subtitle" is the small line
 * above the title (or the paragraph below it in the newsletter); null = the section has none
 * unless the Studio sets one.
 */
export const SECTION_TEXT_DEFAULTS: Partial<Record<SectionId, { title: string; subtitle: string | null }>> = {
  collections:   { title: 'Comprar por categoría', subtitle: null },
  products:      { title: 'A punto para brillar', subtitle: null },
  about:         { title: 'Maestros del Brillo desde 2024', subtitle: 'Nuestra Filosofía' },
  lookbook:      { title: 'Lookbook 2026', subtitle: 'Editorial' },
  videoCommerce: { title: 'NEZUS REELS', subtitle: null },
  testimonials:  { title: 'Nuestros Clientes', subtitle: 'Experiencias' },
  newsletter:    {
    title: 'Regístrate y consigue un 10 % de descuento',
    subtitle:
      'Entérate antes que nadie de todas las actualizaciones sobre nuevas colecciones, ideas de estilo y de regalo y acceso exclusivo. Regístrate hoy en el Nezus Club y recibe un 10 % de descuento* en tu próxima compra online (solo en artículos sin descuento).',
  },
}

/** Sections whose texts are edited in another Studio module */
export const SECTION_TEXT_ELSEWHERE: Partial<Record<SectionId, string>> = {
  hero:       'Hero',
  promotions: 'Promociones',
  footer:     'Footer',
}

export function sectionHeading(
  id: SectionId,
  section?: Pick<SectionConfig, 'title' | 'subtitle'> | null,
): { title: string; subtitle: string | null } {
  const d = SECTION_TEXT_DEFAULTS[id] ?? { title: '', subtitle: null }
  return {
    title: str(section?.title, 120) || d.title,
    subtitle: (id === 'newsletter' ? text(section?.subtitle, 600) : str(section?.subtitle, 120)) || d.subtitle,
  }
}

// ---------------------------------------------------------------------------
// Sobre Nosotros
// ---------------------------------------------------------------------------

export interface AboutContent {
  intro: string
  image: string
  imageAlt: string
  label: string
  heading: string
  body: string
  ctaLabel: string
  ctaHref: string
}

export const ABOUT_DEFAULTS: AboutContent = {
  intro:
    'Desde nuestra fundación, nos impulsa la pasión por el diseño y la maestría artesanal, convirtiendo la bisutería fina en piezas memorables cargadas de luz y elegancia.',
  image: 'https://res.cloudinary.com/dn36m0jer/image/upload/v1771386096/nezus/products/img-20251121-wa0240.jpg',
  imageAlt: 'Modelo luciendo joyas de la campaña Nezus',
  label: 'Curaduría Exclusiva',
  heading: 'Brillo casual',
  body:
    'Nuestras piezas redefinen la sofisticación diaria. Con un tallado meticuloso y una selección rigurosa de gemas y cristales, cada accesorio está diseñado para jugar con la luz de forma mágica, realzando tu magnetismo en cualquier ocasión.',
  ctaLabel: 'Descubre la colección',
  ctaHref: '/tienda',
}

export function aboutContent(section?: Pick<SectionConfig, 'customProps'> | null): AboutContent {
  const p = props(section)
  const image = safeImage(p.image)
  return {
    intro: text(p.intro) || ABOUT_DEFAULTS.intro,
    image: image ?? ABOUT_DEFAULTS.image,
    // A new image without its own description falls back to an empty-safe generic one
    imageAlt: str(p.imageAlt, 160) || (image ? 'Imagen de la sección Sobre Nosotros' : ABOUT_DEFAULTS.imageAlt),
    label: pick(p.label, ABOUT_DEFAULTS.label, 60),
    heading: pick(p.heading, ABOUT_DEFAULTS.heading, 120),
    body: text(p.body) || ABOUT_DEFAULTS.body,
    ctaLabel: pick(p.ctaLabel, ABOUT_DEFAULTS.ctaLabel, 40),
    ctaHref: safeHref(p.ctaHref) ?? ABOUT_DEFAULTS.ctaHref,
  }
}

// ---------------------------------------------------------------------------
// Lookbook
// ---------------------------------------------------------------------------

export interface StoryLink {
  label: string
  href: string
}

export interface LookbookStory {
  label: string
  title: string
  description: string
  image: string
  imageAlt: string
  links: StoryLink[]
}

export const LOOKBOOK_INTRO_DEFAULT =
  'Una narrativa visual de elegancia, sofisticación y brillo absoluto. Descubre la pieza que eleva tu estilo al siguiente nivel.'

export const LOOKBOOK_DEFAULT_STORIES: LookbookStory[] = [
  {
    label: 'Estilo Urbano',
    title: 'Resplandor Estival',
    description:
      'Una celebración del brillo vibrante. Diseños radiantes que capturan la esencia del verano y resaltan tu magnetismo natural bajo cualquier luz con el estilo contemporáneo que define tu día a día.',
    image: '/images/lifestyle/lifestyle-aretes-mandala-negro-celeste.png',
    imageAlt: 'Aretes mandala negro y celeste de la colección Resplandor Estival',
    links: [
      { label: 'Comprar ahora', href: '/tienda?category=resplandor-estival' },
      { label: 'Descubrir más', href: '/tienda?category=resplandor-estival' },
    ],
  },
  {
    label: 'Reflejo Estelar',
    title: 'Elegancia Nocturna',
    description:
      'Aretes y collares que capturan la refracción de las estrellas. El complemento definitivo para cenas de gala o noches memorables, donde el brillo y las formas exclusivas son las protagonistas absolutas.',
    image: '/images/lifestyle/product_17_lifestyle.png',
    imageAlt: 'Pieza de la colección Elegancia Nocturna',
    links: [
      { label: 'Comprar ahora', href: '/tienda?category=elegancia-nocturna' },
      { label: 'Descubrir más', href: '/tienda?category=elegancia-nocturna' },
    ],
  },
  {
    label: 'Colección Exclusiva',
    title: 'Geometría del Lujo',
    description:
      'El encanto de la geometría cristalina. Formas arquitectónicas y siluetas expresivas donde cada faceta crea un espectáculo de sofisticación incomparable para elevar tu estilo al siguiente nivel.',
    image: '/images/lifestyle/lifestyle-corazon-piedras-verdes.png',
    imageAlt: 'Corazón con piedras verdes de la colección Geometría del Lujo',
    links: [
      { label: 'Comprar ahora', href: '/tienda?category=geometria-del-lujo' },
      { label: 'Descubrir más', href: '/tienda?category=geometria-del-lujo' },
    ],
  },
]

function cleanStory(raw: Props): LookbookStory | null {
  const title = str(raw.title, 120)
  const image = safeImage(raw.image)
  // A story needs at least a title and an image to be shown
  if (!title || !image) return null
  const links = list(raw.links)
    .map((l) => ({ label: str(l.label, 40), href: safeHref(l.href) }))
    .filter((l): l is StoryLink => !!l.label && !!l.href)
    .slice(0, MAX_STORY_LINKS)
  return {
    label: str(raw.label, 60),
    title,
    description: text(raw.description, 800),
    image,
    imageAlt: str(raw.imageAlt, 160) || title,
    links,
  }
}

export function lookbookContent(section?: Pick<SectionConfig, 'customProps'> | null): {
  intro: string
  stories: LookbookStory[]
} {
  const p = props(section)
  const edited = Array.isArray(p.stories)
  const stories = list(p.stories).map(cleanStory).filter((s): s is LookbookStory => !!s).slice(0, MAX_LOOKBOOK_STORIES)
  return {
    intro: text(p.intro, 600) || LOOKBOOK_INTRO_DEFAULT,
    // Once the Studio saves its own list it is used as is; if every story is incomplete, the original ones stay
    stories: edited && stories.length > 0 ? stories : LOOKBOOK_DEFAULT_STORIES,
  }
}

// ---------------------------------------------------------------------------
// Testimonios
// ---------------------------------------------------------------------------

export interface Testimonial {
  quote: string
  name: string
  location: string
  product: string
  rating: number
  verified: boolean
  initials: string
}

export const TESTIMONIALS_INTRO_DEFAULT = 'Descubre las historias de quienes ya disfrutan de nuestras piezas exclusivas.'

type TestimonialSeed = Omit<Testimonial, 'initials'>

const SEED_TESTIMONIALS: TestimonialSeed[] = [
  {
    quote:
      '¡Absolutamente enamorada de mi nuevo collar! La calidad es increíble y el diseño es simplemente perfecto. ¡Recibo cumplidos cada vez que lo uso!',
    name: 'Ana Lucía R.', location: 'Lima, Perú', rating: 5, verified: true, product: 'Collar Elegancia Dorada',
  },
  {
    quote:
      'El servicio al cliente fue excepcional. Me ayudaron a elegir el regalo perfecto para mi esposa y llegó justo a tiempo. ¡Definitivamente volveré a comprar aquí!',
    name: 'Carlos G.', location: 'Arequipa, Perú', rating: 5, verified: true, product: 'Set Aniversario Premium',
  },
  {
    quote:
      'Compré unos aretes y son aún más bonitos en persona. Se nota que están hechos con mucho cuidado y atención al detalle. ¡Mi nueva tienda de joyería favorita!',
    name: 'Sofía M.', location: 'Trujillo, Perú', rating: 5, verified: true, product: 'Aretes Gota Dorada',
  },
  {
    quote:
      'Las pulseras que compré para mis amigas fueron un éxito total. Todas quedaron encantadas con la calidad y los colores. ¡Excelente opción para regalos!',
    name: 'María Elena P.', location: 'Cusco, Perú', rating: 5, verified: true, product: 'Pulsera Artesanal',
  },
  {
    quote:
      'Increíble variedad de diseños únicos. Cada pieza que he comprado es especial y diferente. Me encanta poder encontrar accesorios tan originales.',
    name: 'Luciana V.', location: 'Piura, Perú', rating: 5, verified: false, product: 'Colección Verano',
  },
  {
    quote:
      'La atención personalizada es lo que más me gusta. Siempre me asesoran para elegir las piezas que mejor combinan con mi estilo. ¡Son los mejores!',
    name: 'Patricia S.', location: 'Ica, Perú', rating: 5, verified: true, product: 'Aretes Corazón Turquesa',
  },
]

/** "María Elena P." → "ME"; "Ana" → "A" */
export function initialsOf(name: string): string {
  const words = name
    .replace(/[^\p{L}\s]/gu, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 1 || /\p{Lu}/u.test(w))
  return words
    .slice(0, 2)
    .map((w) => w[0]!.toLocaleUpperCase('es'))
    .join('')
}

const withInitials = (t: TestimonialSeed): Testimonial => ({ ...t, initials: initialsOf(t.name) })

export const TESTIMONIAL_DEFAULTS: Testimonial[] = SEED_TESTIMONIALS.map(withInitials)

function cleanTestimonial(raw: Props): Testimonial | null {
  const quote = text(raw.quote, 500)
  const name = str(raw.name, 60)
  if (!quote || !name) return null
  const rating = Math.round(Number(raw.rating))
  return withInitials({
    quote,
    name,
    location: str(raw.location, 60),
    product: str(raw.product, 80),
    rating: Number.isFinite(rating) && rating >= 1 && rating <= 5 ? rating : 5,
    verified: raw.verified === true,
  })
}

export function testimonialsContent(section?: Pick<SectionConfig, 'customProps'> | null): {
  intro: string
  items: Testimonial[]
} {
  const p = props(section)
  const edited = Array.isArray(p.items)
  const items = list(p.items).map(cleanTestimonial).filter((t): t is Testimonial => !!t).slice(0, MAX_TESTIMONIALS)
  return {
    intro: text(p.intro, 600) || TESTIMONIALS_INTRO_DEFAULT,
    items: edited && items.length > 0 ? items : TESTIMONIAL_DEFAULTS,
  }
}
