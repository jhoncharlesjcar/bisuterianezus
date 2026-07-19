"use client"

import { useState, useEffect, useMemo } from "react"
import { usePathname } from "next/navigation"
import Link from "next/link"
import Image from "next/image"
import { SiTiktok, SiWhatsapp, SiInstagram, SiFacebook } from "@icons-pack/react-simple-icons"
import { MapPin, Phone, Mail, ChevronRight, CreditCard, Truck, Shield, Clock, Instagram, Facebook, ArrowRight, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useToast } from "@/hooks/use-toast"
import { motion, AnimatePresence } from "framer-motion"
import { useRef } from "react"
import { useGSAP } from "@gsap/react"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, useGSAP)
}
import { createClient } from "@/lib/supabase/client"
import { cn } from "@/lib/utils"
import { useSiteConfig } from "@/hooks/use-site-config"
import { useStudioConfig } from "@/features/studio/components/shell/studio-preview-provider"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"

const DEFAULT_CONFIG = {
  whatsapp_number: "+51935128673",
  contact_email: "bisuterianezus@gmail.com",
  instagram_url: "https://instagram.com/bisuterianezus",
  facebook_url: "https://www.facebook.com/share/1GAMLHfNR1/",
  tiktok_url: "https://tiktok.com/@bisuteria.nezus",
  address: "Jr. José Gálvez 444 stand N°25 Magdalena del Mar, Lima, Perú"
}

export function Footer() {
  const pathname = usePathname()
  const supabase = useMemo(() => createClient(), [])
  const { config } = useSiteConfig()
  const { config: studioConfig } = useStudioConfig()
  const footerConfig = studioConfig.footer

  const currentConfig = {
    whatsapp_number: footerConfig?.contactPhone || config?.whatsapp_number || DEFAULT_CONFIG.whatsapp_number,
    contact_email: footerConfig?.contactEmail || config?.contact_email || DEFAULT_CONFIG.contact_email,
    instagram_url: config?.instagram_url || DEFAULT_CONFIG.instagram_url,
    facebook_url: config?.facebook_url || DEFAULT_CONFIG.facebook_url,
    tiktok_url: config?.tiktok_url || DEFAULT_CONFIG.tiktok_url,
    address: footerConfig?.contactAddress || config?.address || DEFAULT_CONFIG.address
  }

  const contactMethods = [
    {
      icon: Facebook,
      href: currentConfig.facebook_url,
    },
    {
      icon: Instagram,
      href: currentConfig.instagram_url,
    },
    {
      icon: SiTiktok,
      href: currentConfig.tiktok_url,
    },
  ]

  const footerRef = useRef<HTMLElement>(null)

  useGSAP(() => {
    if (pathname.startsWith("/admin")) return
    if (!studioConfig.motion.enabled) {
      gsap.set(".footer-content-gsap", { opacity: 1 })
      return
    }

    gsap.fromTo(
      ".footer-content-gsap",
      { opacity: 0 },
      {
        opacity: 1,
        duration: studioConfig.motion.defaultDuration * 1.5,
        ease: studioConfig.motion.defaultEase === 'luxury' ? "power3.out" : "power2.out",
        scrollTrigger: studioConfig.motion.scrollTrigger ? {
          trigger: footerRef.current,
          start: "top 95%",
          once: true,
        } : undefined
      }
    )
  }, { dependencies: [studioConfig.motion, pathname], scope: footerRef })

  if (pathname.startsWith("/admin")) return null

  return (
    <>
      <footer
        id="contacto"
        ref={footerRef}
        className={cn(
          "relative font-swarovski border-t",
          footerConfig?.background === 'white'
            ? "bg-white text-black border-neutral-200"
            : footerConfig?.background === 'dark'
              ? "bg-[#111111] text-white border-neutral-900"
              : "bg-black text-white border-neutral-900",
          footerConfig?.textAlignment === 'center' ? "text-center" : "text-left"
        )}
      >
        <div className="container mx-auto px-4 md:px-8 lg:px-16 py-16 md:py-20 max-w-[1400px] footer-content-gsap opacity-0">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-12 lg:gap-8">

            {/* Column 1: Brand Info */}
            <div className={cn(
              "lg:col-span-4 flex flex-col pr-0 md:pr-12",
              footerConfig?.textAlignment === 'center' ? "items-center text-center" : "items-start text-left"
            )}>
              <Link href="/" className="inline-block mb-6 group relative">
                <span className={cn(
                  "font-serif text-5xl font-normal tracking-[0.45em] mr-[-0.45em] block leading-none",
                  footerConfig?.background === 'white' ? "text-black" : "text-white"
                )}>NEZUS</span>
              </Link>

              <p className={cn(
                "text-xs md:text-sm font-normal leading-relaxed max-w-sm mb-10",
                footerConfig?.background === 'white' ? "text-black/70" : "text-white/80"
              )}>
                {footerConfig?.slogan || "Elevando la esencia de la mujer peruana con piezas que combinan tradición, modernidad y un brillo inigualable."}
              </p>

              {/* Social Section */}
              {footerConfig?.showSocials && (
                <div className={cn(
                  "flex flex-col w-full space-y-5",
                  footerConfig?.textAlignment === 'center' ? "items-center" : "items-start"
                )}>
                  <span className={cn(
                    "text-[9px] uppercase tracking-[0.2em] font-semibold font-swarovski leading-relaxed max-w-xs",
                    footerConfig?.background === 'white' ? "text-black/50" : "text-white"
                  )}>
                    SÍGUENOS EN NUESTRAS REDES SOCIALES PARA NO PERDERTE DE LAS NOVEDADES.
                  </span>
                  <div className={cn(
                    "flex items-center gap-4 w-full",
                    footerConfig?.textAlignment === 'center' ? "justify-center" : "justify-start"
                  )}>
                    {contactMethods.map((method, i) => (
                      <a
                        key={i}
                        href={method.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group relative flex items-center justify-center"
                      >
                        <div className={cn(
                          "w-10 h-10 rounded-full border flex items-center justify-center transition-all duration-300",
                          footerConfig?.background === 'white'
                            ? "border-black/20 hover:bg-black hover:border-black hover:text-white"
                            : "border-white/20 hover:bg-white hover:border-white hover:text-black"
                        )}>
                          <method.icon className={cn(
                            "w-4 h-4 transition-all duration-300 group-hover:scale-110",
                            footerConfig?.background === 'white'
                              ? "text-black group-hover:text-white"
                              : "text-white group-hover:text-black"
                          )} />
                        </div>
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* ---------------- MOBILE ACCORDION VIEW ---------------- */}
            <div className={cn(
              "lg:hidden col-span-1 mt-8 space-y-2 border-t pt-8",
              footerConfig?.background === 'white' ? "border-black/10" : "border-white/10"
            )}>
              <Accordion type="single" collapsible className="w-full">
                {/* Accordion 1: Explora Nezus */}
                <AccordionItem
                  value="explora"
                  className={cn(
                    "border-b",
                    footerConfig?.background === 'white' ? "border-black/10" : "border-white/10"
                  )}
                >
                  <AccordionTrigger
                    Icon={Plus}
                    iconClassName={footerConfig?.background === 'white' ? "text-black/60" : "text-white/60"}
                    className={cn(
                      "text-[11px] uppercase tracking-[0.25em] font-bold font-swarovski py-4 hover:no-underline",
                      footerConfig?.background === 'white' ? "text-black" : "text-white"
                    )}
                  >
                    EXPLORA NEZUS
                  </AccordionTrigger>
                  <AccordionContent>
                    <ul className="space-y-3.5 pb-4">
                      {[
                        { label: "Aretes", value: "aretes" },
                        { label: "Collares", value: "collares" },
                        { label: "Pulseras", value: "pulseras" },
                        { label: "Nuestra Esencia", href: "/#nosotros" },
                        { label: "Lookbook", href: "/#lookbook" },
                        { label: "Resplandor Estival", value: "resplandor-estival" },
                        { label: "Elegancia Nocturna", value: "elegancia-nocturna" },
                        { label: "Geometría del Lujo", value: "geometria-del-lujo" },
                        { label: "Colección Estelar (Promo)", value: "coleccion-estelar" },
                        { label: "Edición Limitada", value: "edicion-limitada" },
                      ].map((item, i) => (
                        <li key={i}>
                          <Link
                            href={item.href || `/tienda?category=${item.value}`}
                            className={cn(
                              "text-[13px] hover:text-[#B59D7C] transition-colors font-medium tracking-wide block py-1",
                              footerConfig?.background === 'white' ? "text-black/80" : "text-white/80"
                            )}
                          >
                            {item.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </AccordionContent>
                </AccordionItem>

                {/* Accordion 2: Condiciones Legales */}
                <AccordionItem
                  value="legales"
                  className={cn(
                    "border-b",
                    footerConfig?.background === 'white' ? "border-black/10" : "border-white/10"
                  )}
                >
                  <AccordionTrigger
                    Icon={Plus}
                    iconClassName={footerConfig?.background === 'white' ? "text-black/60" : "text-white/60"}
                    className={cn(
                      "text-[11px] uppercase tracking-[0.25em] font-bold font-swarovski py-4 hover:no-underline",
                      footerConfig?.background === 'white' ? "text-black" : "text-white"
                    )}
                  >
                    CONDICIONES LEGALES
                  </AccordionTrigger>
                  <AccordionContent>
                    <ul className="space-y-3.5 pb-4">
                      {[
                        { label: "Política De Privacidad", href: "/politica-privacidad" },
                        { label: "Términos & Condiciones", href: "/terminos" },
                      ].map((item, i) => (
                        <li key={i}>
                          <Link
                            href={item.href}
                            className={cn(
                              "text-[13px] hover:text-[#B59D7C] transition-colors font-medium tracking-wide block py-1",
                              footerConfig?.background === 'white' ? "text-black/80" : "text-white/80"
                            )}
                          >
                            {item.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </AccordionContent>
                </AccordionItem>

                {/* Accordion 3: Contacto */}
                <AccordionItem value="contacto" className="border-none">
                  <AccordionTrigger
                    Icon={Plus}
                    iconClassName={footerConfig?.background === 'white' ? "text-black/60" : "text-white/60"}
                    className={cn(
                      "text-[11px] uppercase tracking-[0.25em] font-bold font-swarovski py-4 hover:no-underline",
                      footerConfig?.background === 'white' ? "text-black" : "text-white"
                    )}
                  >
                    CONTACTO
                  </AccordionTrigger>
                  <AccordionContent>
                    <div className="flex flex-col space-y-6 pb-4 pt-2">
                      <a
                        href={`https://wa.me/${currentConfig.whatsapp_number.replace(/\D/g, "")}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group flex items-start gap-3.5 transition-all duration-300"
                      >
                        <SiWhatsapp className={cn(
                          "w-5 h-5 shrink-0 mt-0.5",
                          footerConfig?.background === 'white' ? "text-black" : "text-white"
                        )} />
                        <div className="flex flex-col">
                          <span className={cn(
                            "font-swarovski font-bold text-sm leading-tight",
                            footerConfig?.background === 'white' ? "text-black" : "text-white"
                          )}>Asesoría Via WhatsApp</span>
                          <span className={cn(
                            "text-[13px] font-medium mt-0.5",
                            footerConfig?.background === 'white' ? "text-black/90" : "text-white/90"
                          )}>{currentConfig.whatsapp_number}</span>
                        </div>
                      </a>

                      <a
                        href={`mailto:${currentConfig.contact_email}`}
                        className="group flex items-start gap-3.5 transition-all duration-300"
                      >
                        <Mail className={cn(
                          "w-5 h-5 shrink-0 mt-0.5",
                          footerConfig?.background === 'white' ? "text-black" : "text-white"
                        )} />
                        <div className="flex flex-col">
                          <span className={cn(
                            "font-swarovski font-bold text-sm leading-tight",
                            footerConfig?.background === 'white' ? "text-black" : "text-white"
                          )}>Correo</span>
                          <span className={cn(
                            "text-[13px] font-medium mt-0.5",
                            footerConfig?.background === 'white' ? "text-black/90" : "text-white/90"
                          )}>{currentConfig.contact_email}</span>
                        </div>
                      </a>

                      <div className="flex items-start gap-3.5">
                        <MapPin className={cn(
                          "w-5 h-5 shrink-0 mt-0.5",
                          footerConfig?.background === 'white' ? "text-black" : "text-white"
                        )} strokeWidth={1.5} />
                        <div className="flex flex-col">
                          <span className={cn(
                            "font-swarovski font-bold text-sm leading-tight",
                            footerConfig?.background === 'white' ? "text-black" : "text-white"
                          )}>Ubicación</span>
                          <span className={cn(
                            "text-[13px] font-medium mt-0.5 leading-relaxed",
                            footerConfig?.background === 'white' ? "text-black/90" : "text-white/90"
                          )}>{currentConfig.address}</span>
                        </div>
                      </div>

                      {/* Embedded Map Mobile */}
                      <div className={cn(
                        "w-full aspect-2/1 border overflow-hidden relative shadow-inner mt-2",
                        footerConfig?.background === 'white' ? "bg-neutral-100 border-black/10" : "bg-[#121212] border-white/10"
                      )}>
                        <iframe
                          src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d243.83190837711345!2d-77.07198562984713!3d-12.09088078789748!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x9105c9a6e5b6267f%3A0xb2d20716b1830baa!2s06000%20Jr%2C%20Jir%C3%B3n%20Jos%C3%A9%20G%C3%A1lvez%20444%2C%20Magdalena%20del%20Mar%2015086!5e0!3m2!1ses-419!2spe!4v1780170831941!5m2!1ses-419!2spe"
                          className={cn(
                            "w-full h-full border-0 opacity-80 hover:opacity-100 transition-opacity duration-300",
                            footerConfig?.background === 'white' ? "" : "grayscale invert"
                          )}
                          allowFullScreen
                          loading="lazy"
                        />
                      </div>
                    </div>
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </div>

            {/* ---------------- DESKTOP VIEW ---------------- */}
            {/* Column 2: Explora Nezus */}
            <div className="hidden lg:block lg:col-span-3 space-y-6">
              <h3 className={cn(
                "text-[11px] uppercase tracking-[0.25em] font-bold font-swarovski",
                footerConfig?.background === 'white' ? "text-black" : "text-white"
              )}>
                EXPLORA NEZUS
              </h3>
              <ul className="space-y-3.5">
                {[
                  { label: "Aretes", value: "aretes" },
                  { label: "Collares", value: "collares" },
                  { label: "Pulseras", value: "pulseras" },
                  { label: "Nuestra Esencia", href: "/#nosotros" },
                  { label: "Lookbook", href: "/#lookbook" },
                  { label: "Resplandor Estival", value: "resplandor-estival" },
                  { label: "Elegancia Nocturna", value: "elegancia-nocturna" },
                  { label: "Geometría del Lujo", value: "geometria-del-lujo" },
                  { label: "Colección Estelar (Promo)", value: "coleccion-estelar" },
                  { label: "Edición Limitada", value: "edicion-limitada" },
                ].map((item, i) => (
                  <li key={i}>
                    <Link
                      href={item.href || `/tienda?category=${item.value}`}
                      className="text-[13px] text-white hover:text-[#B59D7C] transition-colors font-medium tracking-wide"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Column 3: Condiciones Legales */}
            <div className="hidden lg:block lg:col-span-2 space-y-6">
              <h3 className={cn(
                "text-[11px] uppercase tracking-[0.25em] font-bold font-swarovski",
                footerConfig?.background === 'white' ? "text-black" : "text-white"
              )}>
                CONDICIONES LEGALES
              </h3>
              <ul className="space-y-3.5">
                {[
                  { label: "Política De Privacidad", href: "/politica-privacidad" },
                  { label: "Términos & Condiciones", href: "/terminos" },
                ].map((item, i) => (
                  <li key={i}>
                    <Link
                      href={item.href}
                      className="text-[13px] text-white hover:text-[#B59D7C] transition-colors font-medium tracking-wide"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Column 4: Contacto */}
            <div className="hidden lg:block lg:col-span-3 space-y-6">
              <h3 className={cn(
                "text-[11px] uppercase tracking-[0.25em] font-bold font-swarovski",
                footerConfig?.background === 'white' ? "text-black" : "text-white"
              )}>
                CONTACTO
              </h3>
              <div className="flex flex-col space-y-5">
                <a
                  href={`https://wa.me/${currentConfig.whatsapp_number.replace(/\D/g, "")}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-start gap-3.5 transition-all duration-300"
                >
                  <SiWhatsapp className="w-5 h-5 shrink-0 text-white mt-0.5" />
                  <div className="flex flex-col">
                    <span className="font-swarovski font-bold text-sm text-white leading-tight">Asesoría Via WhatsApp</span>
                    <span className="text-[13px] text-white/90 font-medium mt-0.5">{currentConfig.whatsapp_number}</span>
                  </div>
                </a>

                <a
                  href={`mailto:${currentConfig.contact_email}`}
                  className="group flex items-start gap-3.5 transition-all duration-300"
                >
                  <Mail className="w-5 h-5 shrink-0 text-white mt-0.5" />
                  <div className="flex flex-col">
                    <span className="font-swarovski font-bold text-sm text-white leading-tight">Correo</span>
                    <span className="text-[13px] text-white/90 font-medium mt-0.5">{currentConfig.contact_email}</span>
                  </div>
                </a>

                <div className="flex items-start gap-3.5">
                  <MapPin className="w-5 h-5 shrink-0 text-white mt-0.5" strokeWidth={1.5} />
                  <div className="flex flex-col">
                    <span className="font-swarovski font-bold text-sm text-white leading-tight">Ubicación</span>
                    <span className="text-[13px] text-white/90 font-medium mt-0.5 leading-relaxed">{currentConfig.address}</span>
                  </div>
                </div>

                {/* Embedded Map */}
                <div className="w-full aspect-2/1 bg-[#121212] border border-white/10 overflow-hidden relative shadow-inner mt-4">
                  <iframe
                    src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d243.83190837711345!2d-77.07198562984713!3d-12.09088078789748!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x9105c9a6e5b6267f%3A0xb2d20716b1830baa!2s06000%20Jr%2C%20Jir%C3%B3n%20Jos%C3%A9%20G%C3%A1lvez%20444%2C%20Magdalena%20del%20Mar%2015086!5e0!3m2!1ses-419!2spe!4v1780170831941!5m2!1ses-419!2spe"
                    className="w-full h-full grayscale invert border-0 opacity-80 hover:opacity-100 transition-opacity duration-300"
                    allowFullScreen
                    loading="lazy"
                  />
                </div>
              </div>
            </div>

          </div>
        </div>

        <div className="border-t border-white/5 footer-content-gsap opacity-0">
          <div className="container mx-auto px-4 md:px-8 lg:px-16 py-8 max-w-[1400px]">
            <div className="flex flex-col md:flex-row justify-between items-center gap-8">
              <p className={cn(
                "text-[8px] uppercase tracking-[0.25em] font-light text-center md:text-left leading-relaxed max-w-md font-swarovski",
                footerConfig?.background === 'white' ? "text-black/50" : "text-white/50"
              )}>
                {footerConfig?.copyrightText || `© ${new Date().getFullYear()} Nezus Bisutería Artesanal Fina. Todos los derechos reservados. Diseñado por Jcar Labs.`}
              </p>

              <div className="flex items-center gap-8">
                <span className={cn(
                  "text-[8px] uppercase tracking-[0.2em] font-light font-swarovski",
                  footerConfig?.background === 'white' ? "text-black/30" : "text-white/30"
                )}>
                  design and dev by Jcar Labs | Lima, Perú
                </span>
              </div>
            </div>
          </div>
        </div>

      </footer>
    </>
  )
}
