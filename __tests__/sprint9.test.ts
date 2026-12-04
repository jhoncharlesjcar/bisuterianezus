import { describe, expect, it } from "vitest"
import {
  ABOUT_DEFAULTS,
  LOOKBOOK_DEFAULT_STORIES,
  LOOKBOOK_INTRO_DEFAULT,
  MAX_LOOKBOOK_STORIES,
  MAX_TESTIMONIALS,
  TESTIMONIAL_DEFAULTS,
  aboutContent,
  findSection,
  initialsOf,
  lookbookContent,
  safeHref,
  safeImage,
  sectionHeading,
  testimonialsContent,
} from "@/features/studio/lib/section-content"
import { sanitizeObject } from "@/features/studio/lib/sanitizer"
import type { SectionConfig } from "@/features/studio/types/section.types"

const sec = (over: Partial<SectionConfig> = {}): SectionConfig => ({ id: "about", visible: true, order: 0, ...over })

describe("Section title and subtitle from the Studio", () => {
  it("uses what the Studio saved and the original text when empty", () => {
    expect(sectionHeading("about", sec({ title: "  Nuestra   historia ", subtitle: "Desde Lima" }))).toEqual({
      title: "Nuestra historia",
      subtitle: "Desde Lima",
    })
    expect(sectionHeading("about", sec({ title: "", subtitle: "   " }))).toEqual({
      title: "Maestros del Brillo desde 2024",
      subtitle: "Nuestra Filosofía",
    })
    expect(sectionHeading("products", undefined)).toEqual({ title: "A punto para brillar", subtitle: null })
  })

  it("keeps line breaks in the newsletter text", () => {
    expect(sectionHeading("newsletter", sec({ id: "newsletter", subtitle: "Línea 1\nLínea 2" })).subtitle).toBe("Línea 1\nLínea 2")
  })

  it("finds a section by id", () => {
    expect(findSection([sec(), sec({ id: "lookbook" })], "lookbook")?.id).toBe("lookbook")
    expect(findSection(undefined, "about")).toBeUndefined()
  })
})

describe("Links and images typed in the Studio", () => {
  it("accepts pages of the site, anchors and https links only", () => {
    expect(safeHref("/tienda?category=aretes")).toBe("/tienda?category=aretes")
    expect(safeHref("#contacto")).toBe("#contacto")
    expect(safeHref("https://wa.me/51999999999")).toBe("https://wa.me/51999999999")
    expect(safeHref("//evil.com")).toBeNull()
    expect(safeHref("javascript:alert(1)")).toBeNull()
    expect(safeHref("http://inseguro.com")).toBeNull()
    expect(safeHref("")).toBeNull()
  })

  it("accepts images the site is allowed to load", () => {
    expect(safeImage("/images/lifestyle/a.png")).toBe("/images/lifestyle/a.png")
    expect(safeImage("https://res.cloudinary.com/x/image/upload/a.jpg")).toBe("https://res.cloudinary.com/x/image/upload/a.jpg")
    expect(safeImage("https://bxnw.supabase.co/storage/v1/object/public/a.jpg")).not.toBeNull()
    // Hosts outside next.config.mjs / CSP would break the section
    expect(safeImage("https://otro-sitio.com/a.jpg")).toBeNull()
    expect(safeImage("https://supabase.co.evil.com/a.jpg")).toBeNull()
    expect(safeImage("http://res.cloudinary.com/a.jpg")).toBeNull()
    expect(safeImage("//res.cloudinary.com/a.jpg")).toBeNull()
  })
})

describe("Sobre Nosotros", () => {
  it("shows today's content until the Studio changes it", () => {
    expect(aboutContent(sec())).toEqual(ABOUT_DEFAULTS)
  })

  it("uses the edited texts and ignores an unsafe image or link", () => {
    const c = aboutContent(
      sec({ customProps: { heading: "Hecho a mano", body: "Párrafo 1\n\nPárrafo 2", image: "https://otro.com/a.jpg", ctaHref: "javascript:x" } }),
    )
    expect(c.heading).toBe("Hecho a mano")
    expect(c.body).toBe("Párrafo 1\n\nPárrafo 2")
    expect(c.image).toBe(ABOUT_DEFAULTS.image)
    expect(c.ctaHref).toBe("/tienda")
  })

  it("never shows a new image with the old description", () => {
    const c = aboutContent(sec({ customProps: { image: "/images/nueva.jpg" } }))
    expect(c.image).toBe("/images/nueva.jpg")
    expect(c.imageAlt).not.toBe(ABOUT_DEFAULTS.imageAlt)
  })
})

describe("Lookbook", () => {
  it("keeps the three original stories until the Studio saves its own", () => {
    expect(lookbookContent(sec())).toEqual({ intro: LOOKBOOK_INTRO_DEFAULT, stories: LOOKBOOK_DEFAULT_STORIES })
  })

  it("uses the edited stories, skipping incomplete ones and bad links", () => {
    const { stories } = lookbookContent(
      sec({
        customProps: {
          stories: [
            { title: "Noche", image: "/images/a.png", links: [{ label: "Ver", href: "/aretes" }, { label: "Mal", href: "ftp://x" }] },
            { title: "Sin imagen" },
            { image: "/images/b.png" },
          ],
        },
      }),
    )
    expect(stories).toHaveLength(1)
    expect(stories[0]).toMatchObject({ title: "Noche", imageAlt: "Noche", links: [{ label: "Ver", href: "/aretes" }] })
  })

  it("falls back to the originals if every edited story is incomplete, and caps the list", () => {
    expect(lookbookContent(sec({ customProps: { stories: [{ title: "x" }] } })).stories).toBe(LOOKBOOK_DEFAULT_STORIES)
    const many = Array.from({ length: 9 }, (_, i) => ({ title: `H${i}`, image: "/images/a.png" }))
    expect(lookbookContent(sec({ customProps: { stories: many } })).stories).toHaveLength(MAX_LOOKBOOK_STORIES)
  })
})

describe("Testimonios", () => {
  it("keeps today's testimonials until edited", () => {
    expect(testimonialsContent(sec()).items).toBe(TESTIMONIAL_DEFAULTS)
    expect(TESTIMONIAL_DEFAULTS.map((t) => t.initials)).toEqual(["AL", "CG", "SM", "ME", "LV", "PS"])
  })

  it("cleans each testimonial: rating 1–5, verified only when ticked", () => {
    const { items } = testimonialsContent(
      sec({
        customProps: {
          items: [
            { quote: "Me encantó", name: "rosa díaz", rating: 9, verified: "yes" },
            { quote: "Bonito", name: "Juan", rating: "4" },
            { quote: "", name: "Sin cita" },
          ],
        },
      }),
    )
    expect(items).toHaveLength(2)
    expect(items[0]).toMatchObject({ name: "rosa díaz", rating: 5, verified: false, initials: "RD" })
    expect(items[1]).toMatchObject({ rating: 4, initials: "J" })
    const many = Array.from({ length: 20 }, (_, i) => ({ quote: "q", name: `N${i}` }))
    expect(testimonialsContent(sec({ customProps: { items: many } })).items).toHaveLength(MAX_TESTIMONIALS)
  })

  it("computes initials from the name", () => {
    expect(initialsOf("Ana Lucía R.")).toBe("AL")
    expect(initialsOf("Ñusta")).toBe("Ñ")
    expect(initialsOf("")).toBe("")
  })
})

describe("Saving section content", () => {
  it("survives the Studio sanitizer without losing accents or ampersands", () => {
    const saved = sanitizeObject({ customProps: { heading: "Oro & Plata <b>ya</b>", stories: [{ title: "Él", image: "/a.png" }] } })
    expect(saved.customProps.heading).toBe("Oro & Plata ya")
    expect(saved.customProps.stories[0].title).toBe("Él")
  })
})
