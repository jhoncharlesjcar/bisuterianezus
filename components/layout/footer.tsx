"use client"

import { useState, useEffect, useMemo } from "react"
import { usePathname } from "next/navigation"
import Link from "next/link"
import Image from "next/image"
import { SiTiktok, SiWhatsapp, SiInstagram, SiFacebook } from "@icons-pack/react-simple-icons"
import { MapPin, Phone, Mail, ChevronRight, CreditCard, Truck, Shield, Clock, Instagram, Facebook, ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useToast } from "@/hooks/use-toast"
import { motion, AnimatePresence } from "framer-motion"
import { createClient } from "@/lib/supabase/client"
import { cn } from "@/lib/utils"
import { useSiteConfig } from "@/hooks/use-site-config"

const DEFAULT_CONFIG = {
  whatsapp_number: "51935128673",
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

  if (pathname.startsWith("/admin")) return null

  const currentConfig = {
    whatsapp_number: config?.whatsapp_number || DEFAULT_CONFIG.whatsapp_number,
    contact_email: config?.contact_email || DEFAULT_CONFIG.contact_email,
    instagram_url: config?.instagram_url || DEFAULT_CONFIG.instagram_url,
    facebook_url: config?.facebook_url || DEFAULT_CONFIG.facebook_url,
    tiktok_url: config?.tiktok_url || DEFAULT_CONFIG.tiktok_url,
    address: config?.address || DEFAULT_CONFIG.address
  }

  const contactMethods = [
    {
      icon: SiFacebook,
      href: currentConfig.facebook_url,
    },
    {
      icon: SiInstagram,
      href: currentConfig.instagram_url,
    },
    {
      icon: SiTiktok,
      href: currentConfig.tiktok_url,
    },
  ]

  return (
    <>

      <footer id="contacto" className="relative bg-[#0a0a0a] text-white font-swarovski">

        {/* Trust Bar */}
        <div className="border-b border-[#D4AF37]/15">
          <div className="container mx-auto px-4 md:px-8 lg:px-16 py-6 md:py-10 max-w-[1400px]">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-8">
              {[
                { icon: Truck, title: "Envíos Nacionales", desc: "A todo el Perú vía Olva, Shalom, Mavisur y más" },
                { icon: CreditCard, title: "Pago Seguro", desc: "yape, plin, transferencias bancarias" },
                { icon: Shield, title: "Garantía Nezus", desc: "Calidad excepcional asegurada" },
                { icon: Clock, title: "Atención Premium", desc: "Asesoría personalizada" },
              ].map((item, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1, duration: 0.6 }}
                  className="group relative flex items-start gap-4 transition-all duration-300 hover:translate-x-1"
                >
                  <div className="w-5 h-5 shrink-0 flex items-center justify-center text-white transition-transform duration-500 group-hover:scale-110 mt-1">
                    <item.icon className="w-full h-full" strokeWidth={1} />
                  </div>
                  <div className="flex flex-col">
                    <h4 className="font-swarovski text-[11px] mb-[2px] text-white leading-none">{item.title}</h4>
                    <p className="text-[8px] text-white/80 uppercase tracking-[0.15em] leading-[1.2] transition-colors group-hover:text-white">{item.desc}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>

        <div className="container mx-auto px-4 md:px-8 lg:px-16 py-12 md:py-20 lg:py-24 max-w-[1400px]">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-16 lg:gap-8">
            {/* Brand Info */}
            <div className="lg:col-span-4 flex flex-col items-start pr-0 md:pr-12">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6 }}
              >
                <Link href="/" className="inline-block mb-6 group relative">
                  <span className="font-serif text-5xl font-light tracking-tight block leading-none text-white">NEZUS</span>
                  <span className="text-[10px] tracking-[0.4em] font-light text-white/70 uppercase block mt-1">Bisutería Artesanal Fina</span>
                </Link>

                <p className="text-white/90 text-[14px] font-swarovski leading-relaxed max-w-sm mb-10">
                  Elevando la esencia de la mujer peruana con piezas que combinan tradición, modernidad y un brillo inigualable.
                </p>
              </motion.div>

              {/* Social Label & Icons */}
              <div className="flex flex-col items-start w-full">
                <span className="text-[9px] uppercase tracking-[0.25em] text-white/50 font-bold mb-5 font-swarovski">
                  Síguenos en nuestras redes sociales para no perderte de las novedades.
                </span>

                <div className="flex justify-start items-center gap-6 md:gap-8 w-full">
                  {contactMethods.map((method, i) => (
                    <motion.a
                      key={i}
                      href={method.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      initial={{ opacity: 0, scale: 0.8 }}
                      whileInView={{ opacity: 1, scale: 1 }}
                      viewport={{ once: true }}
                      transition={{ delay: i * 0.1, duration: 0.4 }}
                      className="group relative flex items-center justify-center"
                    >
                      <div
                        className={cn(
                          "w-10 h-10 rounded-full border border-white flex items-center justify-center transition-all duration-300",
                          "group-hover:bg-white group-hover:text-black"
                        )}
                      >
                        <method.icon className="w-5 h-5 transition-transform duration-300 group-hover:scale-110" />
                      </div>
                    </motion.a>
                  ))}
                </div>
              </div>
            </div>

            {/* Menus */}
            <div className="lg:col-span-3 flex lg:justify-center">
              <div className="space-y-10">
                <motion.h3
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6 }}
                  className="text-[11px] uppercase tracking-[0.3em] text-white font-medium mb-8 font-swarovski"
                >
                  Explora Nezus
                </motion.h3>
                <ul className="space-y-4">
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
                    <motion.li
                      key={item.label}
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: i * 0.1, duration: 0.6 }}
                    >
                      <Link
                        href={item.href || `/tienda?category=${item.value}`}
                        className="group relative flex items-center gap-2 transition-all duration-300 hover:translate-x-1 font-swarovski text-[13px] tracking-wide leading-none text-white hover:text-white/80"
                      >
                        <span className="w-1 h-px bg-white/0 group-hover:bg-white/40 group-hover:w-2 transition-all duration-300" />
                        {item.label}
                      </Link>
                    </motion.li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="lg:col-span-2 flex lg:justify-center">
              <div className="space-y-10">
                <motion.h3
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6 }}
                  className="text-[11px] uppercase tracking-[0.3em] text-white font-medium mb-8 whitespace-nowrap font-swarovski"
                >
                  Condiciones Legales
                </motion.h3>
                <ul className="space-y-4">
                  {[
                    { label: "Política De Privacidad", href: "/politica-privacidad" },
                    { label: "Términos & Condiciones", href: "/terminos" },
                  ].map((item, i) => (
                    <motion.li
                      key={item.label}
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: i * 0.1, duration: 0.6 }}
                    >
                      <Link
                        href={item.href}
                        className="group relative flex items-center gap-2 transition-all duration-300 hover:translate-x-1 font-swarovski text-[13px] tracking-wide leading-none text-white/80 hover:text-white whitespace-nowrap"
                      >
                        <span className="w-1 h-px bg-white/0 group-hover:bg-white/40 group-hover:w-2 transition-all duration-300" />
                        {item.label}
                      </Link>
                    </motion.li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Contact & Social - Right Side */}
            <div className="lg:col-span-3 flex flex-col items-start lg:items-end mt-8 lg:mt-0">
              <div className="space-y-10 w-full lg:max-w-[280px]">
                <motion.h3
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6 }}
                  className="text-[11px] uppercase tracking-[0.3em] text-white font-medium mb-8 text-left font-swarovski"
                >
                  CONTACTO
                </motion.h3>

                <div className="flex flex-col space-y-6">
                  <motion.a
                    href={`https://wa.me/${currentConfig.whatsapp_number.replace(/\D/g, "")}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.1, duration: 0.6 }}
                    className="group relative flex items-start gap-4 transition-all duration-300 hover:translate-x-1"
                  >
                    <div className="w-5 h-5 shrink-0 flex items-center justify-center text-white transition-transform duration-500 group-hover:scale-110 mt-1">
                      <SiWhatsapp className="w-full h-full" strokeWidth={1} />
                    </div>
                    <div className="flex flex-col text-left">
                      <h4 className="font-swarovski font-medium text-[14px] mb-[2px] text-white leading-none">Asesoría Vía WhatsApp</h4>
                      <p className="text-[9px] text-white/80 uppercase tracking-[0.2em] leading-[1.2] mb-1 group-hover:text-white transition-colors font-swarovski">Respuesta inmediata</p>
                      <span className="text-[14px] text-white font-swarovski tracking-tight">{currentConfig.whatsapp_number}</span>
                    </div>
                  </motion.a>

                  <motion.a
                    href={`mailto:${currentConfig.contact_email}`}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.05, duration: 0.6 }}
                    className="group relative flex items-start gap-4 transition-all duration-300 hover:translate-x-1"
                  >
                    <div className="w-5 h-5 shrink-0 flex items-center justify-center text-white transition-transform duration-500 group-hover:scale-110 mt-1">
                      <Mail className="w-full h-full" strokeWidth={1} />
                    </div>
                    <div className="flex flex-col text-left">
                      <h4 className="font-swarovski font-medium text-[14px] mb-[2px] text-white leading-none">Correo</h4>
                      <p className="text-[9px] text-white/80 uppercase tracking-[0.2em] font-swarovski leading-[1.2] mb-1 group-hover:text-white transition-colors">Te respondemos en 24h</p>
                      <span className="text-[14px] text-white font-swarovski tracking-tight">{currentConfig.contact_email}</span>
                    </div>
                  </motion.a>

                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.2, duration: 0.6 }}
                    className="flex flex-col gap-4"
                  >
                    <div className="flex items-start gap-4">
                      <div className="w-5 h-5 shrink-0 flex items-center justify-center text-white mt-1">
                        <MapPin className="w-full h-full" strokeWidth={1} />
                      </div>
                      <div className="flex flex-col text-left">
                        <h4 className="font-swarovski font-medium text-[14px] mb-[2px] text-white leading-none">Ubicación</h4>
                        <p className="text-[9px] text-white/70 uppercase tracking-[0.2em] font-swarovski leading-[1.2] mb-1">Visítanos</p>
                        <span className="text-[14px] text-white/90 font-swarovski leading-snug tracking-tight">{currentConfig.address}</span>
                      </div>
                    </div>

                    {/* Embedded Map */}
                    <div className="w-full md:w-[150%] md:max-w-none md:-ml-[50%] aspect-16/10 md:aspect-24/10 bg-[#121212] border border-white/10 overflow-hidden relative shadow-inner group">
                      <iframe
                        src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d243.83190837711345!2d-77.07198562984713!3d-12.09088078789748!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x9105c9a6e5b6267f%3A0xb2d20716b1830baa!2s06000%20Jr%2C%20Jir%C3%B3n%20Jos%C3%A9%20G%C3%A1lvez%20444%2C%20Magdalena%20del%20Mar%2015086!5e0!3m2!1ses-419!2spe!4v1780170831941!5m2!1ses-419!2spe"
                        className="w-full h-full grayscale invert opacity-50 contrast-[1.2] hover:opacity-100 hover:grayscale-0 transition-all duration-700 ease-in-out border-0"
                        allowFullScreen
                        loading="lazy"
                        referrerPolicy="no-referrer-when-downgrade"
                      />
                    </div>
                  </motion.div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-[#D4AF37]/15">
          <div className="container mx-auto px-4 md:px-8 lg:px-16 py-8 max-w-[1400px]">
            <div className="flex flex-col md:flex-row justify-between items-center gap-8">
              <p className="text-[8px] text-white/80 uppercase tracking-[0.25em] font-light text-center md:text-left leading-relaxed max-w-md font-swarovski">
                &copy; {new Date().getFullYear()} Nezus Bisutería Artesanal Fina. Todos los derechos reservados. Diseñado por Jcar Labs.
              </p>

              <div className="flex items-center gap-8">
                <span className="text-[8px] text-white/20 uppercase tracking-[0.2em] font-light font-swarovski">
                  Lima, Perú
                </span>
              </div>
            </div>
          </div>
        </div>

      </footer>
    </>
  )
}
