"use client"

import { usePathname } from "next/navigation"
import Link from "next/link"
import { SiTiktok } from "@icons-pack/react-simple-icons"
import { Instagram, Facebook } from "lucide-react"
import { useScrollReveal } from "@/hooks/use-scroll-reveal"
import { ContactDetails } from "./contact-details"
import styles from "./contact-details.module.css"
import { cn } from "@/lib/utils"
import { useStoreContact } from "@/hooks/use-site-config"
import { useInitialAnchor } from "@/hooks/use-initial-anchor"
import { useStudioConfig } from "@/features/studio/components/shell/studio-preview-provider"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"

const SOCIAL_ICONS = { facebook: Facebook, instagram: Instagram, tiktok: SiTiktok } as const

const groups = [
  {
    title: "Explora Nezus",
    links: [
      ["Aretes", "/tienda?category=aretes"],
      ["Collares", "/tienda?category=collares"],
      ["Pulseras", "/tienda?category=pulseras"],
      ["Nuestra Esencia", "/#nosotros"],
      ["Lookbook", "/#lookbook"],
      ["Resplandor Estival", "/tienda?category=resplandor-estival"],
      ["Elegancia Nocturna", "/tienda?category=elegancia-nocturna"],
      ["Geometría del Lujo", "/tienda?category=geometria-del-lujo"],
      ["Colección Estelar (Promo)", "/tienda?category=coleccion-estelar"],
      ["Edición Limitada", "/tienda?category=edicion-limitada"],
    ],
  },
  {
    title: "Condiciones legales",
    links: [
      ["Política de privacidad", "/politica-privacidad"],
      ["Términos & Condiciones", "/terminos"],
      ["Libro de Reclamaciones", "/libro-reclamaciones"],
    ],
  },
] as const

function FooterLinks({ links }: { links: (typeof groups)[number]["links"] }) {
  return (
    <ul className="text-[13px] leading-[1.2] tracking-[0.025rem]">
      {links.map(([label, href]) => (
        <li key={href}>
          <Link href={href} className="inline-flex min-h-11 items-center py-2 opacity-75 transition-opacity hover:opacity-100 lg:min-h-[37px]">
            <span className="store-label">{label}</span>
          </Link>
        </li>
      ))}
    </ul>
  )
}

const trigger = "min-h-[84px] items-center rounded-none px-[13px] font-sans text-[13px] font-semibold tracking-[0.025rem] uppercase hover:no-underline"
const chevron = "size-5 translate-y-0 text-current stroke-1"

export function Footer() {
  const pathname = usePathname()
  const { config } = useStudioConfig()
  const reveal = useScrollReveal()
  const footer = config.footer
  const contact = useStoreContact()
  useInitialAnchor("contacto")

  if (pathname.startsWith("/admin") || pathname.startsWith("/checkout")) return null

  return (
    <footer
      id="contacto"
      className={cn(
        styles.footer,
        "font-sans tracking-[0.025rem]",
        footer.background === "white" ? "bg-white text-black" : footer.background === "dark" ? "bg-[#111] text-white" : "bg-black text-white",
        footer.textAlignment === "center" ? "text-center" : "text-left"
      )}
    >
      <div className={cn(styles.inner, "mx-auto max-w-[1440px] px-[13px] md:px-[34px] lg:pt-[55px]")}>
        <div className={styles.columns}>
          <Accordion type="single" collapsible className="lg:hidden">
            {groups.map(group => (
              <AccordionItem key={group.title} value={group.title} className="border-current/35">
                <AccordionTrigger className={trigger} iconClassName={chevron}>{group.title}</AccordionTrigger>
                <AccordionContent className="px-[13px] pb-6">
                  <FooterLinks links={group.links} />
                </AccordionContent>
              </AccordionItem>
            ))}
            <AccordionItem value="contacto" className={styles.mobileContact}>
              <AccordionTrigger className={trigger} iconClassName={chevron}>Contacto</AccordionTrigger>
              <AccordionContent className="px-[13px] pb-6">
                <ContactDetails contact={contact} />
              </AccordionContent>
            </AccordionItem>
          </Accordion>
          {groups.map(group => (
            <div key={group.title} className="hidden lg:block">
              <h3 className={styles.title}>{group.title}</h3>
              <FooterLinks links={group.links} />
            </div>
          ))}
          <div className={styles.contact}>
            <h3 className={styles.title}>Contacto</h3>
            <ContactDetails contact={contact} />
          </div>
        </div>

        <div ref={reveal}
          className="flex flex-col items-center gap-7 border-t border-current/35 px-[13px] pt-[34px] pb-[45px] text-center lg:grid lg:grid-cols-[1fr_auto_1fr] lg:gap-[5vw] lg:px-0 lg:py-[55px]"
        >
          <div className={cn("order-2 max-w-[320px] text-[11px] leading-[1.35] lg:order-1", footer.textAlignment !== "center" && "lg:text-left")}>
            <p>{footer.slogan || "Elevando la esencia de la mujer peruana con piezas que combinan tradición, modernidad y un brillo inigualable."}</p>
            <p className="mt-3">{footer.copyrightText || `© ${new Date().getFullYear()} Nezus Bisutería Artesanal Fina. Todos los derechos reservados. Diseñado por Jcar Labs.`}</p>
            <p className="mt-2 opacity-80">design and dev by Jcar Labs | Lima, Perú</p>
          </div>
          <Link href="/" aria-label="Nezus, inicio" className="order-3 font-serif text-[clamp(52px,15vw,72px)] leading-none font-normal tracking-normal lg:order-2 lg:text-[76px]">
            NEZUS
          </Link>
          {footer.showSocials && (
            <div className="order-1 flex max-w-[270px] flex-col items-center gap-2 lg:order-3 lg:justify-self-end">
              <p className="text-[11px] leading-[1.4]">SÍGUENOS EN NUESTRAS REDES SOCIALES PARA NO PERDERTE DE LAS NOVEDADES.</p>
              <div className="flex">
                {contact.socials.map(social => {
                  const Icon = SOCIAL_ICONS[social.network]
                  return (
                    <a key={social.network} href={social.url} target="_blank" rel="noopener noreferrer"
                      aria-label={`Nezus en ${social.label} (se abre en otra pestaña)`}
                      className="group grid size-11 place-items-center">
                      <span className="grid size-6 place-items-center rounded-full border border-current transition-opacity duration-300 group-hover:opacity-70">
                        <Icon className="size-3.5" aria-hidden />
                      </span>
                    </a>
                  )
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </footer>
  )
}
