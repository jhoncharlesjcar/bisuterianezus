"use client"

import { useState, useMemo } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { useRef } from "react"
import { useGSAP } from "@gsap/react"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, useGSAP)
}
import { Input } from "@/components/ui/input"
import { useToast } from "@/hooks/use-toast"
import { Eye, EyeOff } from "lucide-react"
import { cn } from "@/lib/utils"
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { Checkbox } from "@/components/ui/checkbox"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { peruLocations } from "@/lib/peru-locations"
import { useAuth } from "@/lib/auth-context"
import { createClient } from "@/lib/supabase/client"
import { useStudioConfig } from "@/features/studio/components/shell/studio-preview-provider"

export function Contact() {
  const { toast } = useToast()
  const { signUp } = useAuth()
  const supabase = useMemo(() => createClient(), [])

  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [modalStep, setModalStep] = useState<1 | 2>(1)

  // Form states
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [firstName, setFirstName] = useState("")
  const [lastName, setLastName] = useState("")
  const [phone, setPhone] = useState("")
  const [address, setAddress] = useState("")
  const [addressNumber, setAddressNumber] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Cascading location states
  const [country, setCountry] = useState("")
  const [region, setRegion] = useState("")
  const [provincia, setProvincia] = useState("")
  const [distrito, setDistrito] = useState("")

  // Derived data for cascading selects
  const regionOptions = Object.entries(peruLocations.regions).map(([key, val]) => ({ value: key, label: val.label }))
  const provinciaOptions = region && peruLocations.regions[region]
    ? Object.entries(peruLocations.regions[region].provincias).map(([key, val]) => ({ value: key, label: val.label }))
    : []
  const distritoOptions = region && provincia && peruLocations.regions[region]?.provincias[provincia]
    ? peruLocations.regions[region].provincias[provincia].distritos
    : []

  const handleEmailSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (email) {
      setModalStep(2)
    }
  }

  const resetForm = () => {
    setEmail("")
    setPassword("")
    setFirstName("")
    setLastName("")
    setPhone("")
    setAddress("")
    setAddressNumber("")
    setCountry("")
    setRegion("")
    setProvincia("")
    setDistrito("")
    setModalStep(1)
  }

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      const fullName = `${firstName} ${lastName}`.trim()
      const { error } = await signUp(email, password, fullName)

      if (error) {
        toast({
          title: "Error al registrar",
          description: error.message || "No pudimos crear tu cuenta. Intenta de nuevo.",
          variant: "destructive",
        })
      } else {
        // Save additional profile data (address, phone, location)
        // This will be associated once the user confirms their email
        toast({
          title: "¡Cuenta creada exitosamente!",
          description: "Bienvenida al Nezus Club. Revisa tu correo electrónico para confirmar tu cuenta.",
        })
        resetForm()
        setIsModalOpen(false)
      }
    } catch {
      toast({
        title: "Error",
        description: "Ocurrió un error inesperado. Intenta de nuevo.",
        variant: "destructive",
      })
    }

    setIsSubmitting(false)
  }

  const containerRef = useRef<HTMLElement>(null)
  const { config: studioConfig } = useStudioConfig()
  const motionConfig = studioConfig.motion

  useGSAP(() => {
    if (!motionConfig.enabled) {
      gsap.set(".newsletter-title", { opacity: 1, clipPath: "inset(0% 0% 0% 0%)", y: 0 })
      gsap.set(".newsletter-text", { opacity: 1 })
      gsap.set(".newsletter-btn", { opacity: 1, clipPath: "inset(0% 0% 0% 0%)" })
      gsap.set(".newsletter-emblem", { yPercent: 0, rotate: 45 })
      return
    }

    // Title mask reveal
    gsap.fromTo(
      ".newsletter-title",
      { opacity: 0, clipPath: "inset(100% 0 0 0)", y: 20 },
      {
        opacity: 1,
        clipPath: "inset(0% 0% 0% 0%)",
        y: 0,
        duration: motionConfig.defaultDuration,
        ease: motionConfig.defaultEase === 'luxury' ? "power3.out" : "power2.out",
        scrollTrigger: motionConfig.scrollTrigger ? {
          trigger: ".newsletter-title",
          start: "top 85%",
        } : undefined
      }
    )

    // Paragraph fade in
    gsap.fromTo(
      ".newsletter-text",
      { opacity: 0 },
      {
        opacity: 1,
        duration: motionConfig.defaultDuration * 1.2,
        delay: motionConfig.defaultDelay + 0.2,
        ease: "power2.out",
        scrollTrigger: motionConfig.scrollTrigger ? {
          trigger: ".newsletter-title",
          start: "top 85%",
        } : undefined
      }
    )

    // Button reveal
    gsap.fromTo(
      ".newsletter-btn",
      { opacity: 0, clipPath: "inset(0 100% 0 0)" },
      {
        opacity: 1,
        clipPath: "inset(0% 0% 0% 0%)",
        duration: motionConfig.defaultDuration,
        delay: motionConfig.defaultDelay + 0.4,
        ease: motionConfig.defaultEase === 'luxury' ? "power3.out" : "power2.out",
        scrollTrigger: motionConfig.scrollTrigger ? {
          trigger: ".newsletter-title",
          start: "top 85%",
        } : undefined
      }
    )
    
    // Subtle parallax on the octagon emblem
    gsap.fromTo(
      ".newsletter-emblem",
      { yPercent: 5, rotate: 45 },
      {
        yPercent: -5,
        rotate: 45,
        ease: "none",
        scrollTrigger: motionConfig.scrollTrigger ? {
          trigger: containerRef.current,
          start: "top bottom",
          end: "bottom top",
          scrub: 1.5,
        } : undefined
      }
    )
  }, { dependencies: [motionConfig], scope: containerRef })

  return (
    <section ref={containerRef} className="bg-white">

      {/* Newsletter / Subscription Banner */}
      <div className="w-full py-8 md:py-11 relative overflow-hidden flex items-center justify-center bg-[#FFC4CC] border-y border-black/5">

        {/* Text Content */}
        <div className="container mx-auto px-4 relative z-10 w-full flex flex-col items-center">
          <div className="w-full max-w-2xl flex flex-col items-center">
            <h3
              className="text-black mb-6 md:mb-8 text-center tracking-wide font-medium newsletter-title opacity-0"
              style={{ fontSize: "1.6rem", fontFamily: '"novarese pro"' }}
            >
              Regístrate y consigue un 10 % de descuento
            </h3>

            <p className="text-black font-semibold text-[15px] md:text-[18px] mb-8 md:mb-10 leading-relaxed text-center max-w-2xl newsletter-text opacity-0">
              Entérate antes que nadie de todas las actualizaciones sobre nuevas
              colecciones, ideas de estilo y de regalo y acceso exclusivo. Regístrate hoy en
              el Nezus Club y recibe un 10 % de descuento* en tu próxima compra
              online (solo en artículos sin descuento). <Link href="/terminos" className="underline underline-offset-2 hover:text-black font-bold transition-colors">* Se aplican términos y condiciones</Link>
            </p>

            <Button
              onClick={() => { setIsModalOpen(true); setModalStep(1); }}
              className="h-5 md:h-10 px-10 md:px-15 bg-black text-white hover:bg-black/90 hover:text-white border border-transparent rounded-none text-xs font-bold normal tracking-[0.2em] transition-all duration-300 shadow-none newsletter-btn opacity-0"
            >
              Únete al club
            </Button>
          </div>
        </div>

        {/* Decorative Octagon framed emblem - MASSIVE */}
        <div
          className="absolute right-[-30%] md:right-[-20%] lg:right-[-0%] xl:right-[-5%] top-1/2 -translate-y-1/2 w-[290px] md:w-[430px] lg:w-[540px] xl:w-[630px] flex items-center justify-center pointer-events-none opacity-20 lg:opacity-100"
        >
          <div className="relative w-64 h-60 md:w-[340px] md:h-[340px] lg:w-[450px] lg:h-[450px] flex items-center justify-center border border-black/10 rounded-[30%] overflow-hidden newsletter-emblem">
            <div className="-rotate-45 flex items-center justify-center w-full h-full p-8 lg:p-16">
              <img
                src="/club-emblem.png"
                alt="Nezus Logo"
                className="w-full h-full object-contain"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Multi-step Registration Modal */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className={cn("sm:max-w-[420px] p-0 overflow-hidden bg-white rounded-none", modalStep === 2 && "sm:max-w-[600px] max-h-[90vh] overflow-y-auto")}>
          <DialogTitle className="sr-only">
            {modalStep === 1 ? "Iniciar sesión o crear cuenta" : "Registrarse"}
          </DialogTitle>
          <DialogDescription className="sr-only">
            Formulario de registro del club.
          </DialogDescription>

          {modalStep === 1 ? (
            <div className="flex flex-col p-8 sm:p-12">
              <h2 className="text-2xl sm:text-3xl font-serif text-black mb-3 text-center tracking-wide">Iniciar sesión o crear una cuenta nueva</h2>
              <p className="text-sm font-normal text-black/80 mb-8 text-center">Reconoceremos si ya tienes una cuenta</p>

              <form onSubmit={handleEmailSubmit} className="w-full space-y-8">
                <div className="space-y-2">
                  <Input
                    type="email"
                    placeholder="Dirección de correo electrónico *"
                    required
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    className="h-14 font-normal rounded-none border-x-0 border-t-0 border-b border-black/20 focus-visible:ring-0 focus-visible:border-black shadow-none px-0"
                  />
                </div>
                <Button type="submit" className="w-full h-14 bg-black text-white hover:bg-black/90 rounded-none text-sm font-medium transition-colors mt-4">
                  Continuar
                </Button>
              </form>
            </div>
          ) : (
            <div className="p-8 sm:p-10">
              <h2 className="text-3xl font-serif text-black mb-8 text-center tracking-wide">Registrarse</h2>

              <form onSubmit={handleRegister} className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mt-4">
                  <Input placeholder="Nombre *" required value={firstName} onChange={e => setFirstName(e.target.value)} className="h-12 font-normal rounded-none border-x-0 border-t-0 border-b border-black/20 focus-visible:ring-0 focus-visible:border-black shadow-none px-0" />
                  <Input placeholder="Apellido *" required value={lastName} onChange={e => setLastName(e.target.value)} className="h-12 font-normal rounded-none border-x-0 border-t-0 border-b border-black/20 focus-visible:ring-0 focus-visible:border-black shadow-none px-0" />
                </div>


                <Input placeholder="Dirección *" required value={address} onChange={e => setAddress(e.target.value)} className="h-12 font-normal rounded-none border-x-0 border-t-0 border-b border-black/20 focus-visible:ring-0 focus-visible:border-black shadow-none px-0" />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <Input placeholder="N°*" required value={addressNumber} onChange={e => setAddressNumber(e.target.value)} className="h-12 font-normal rounded-none border-x-0 border-t-0 border-b border-black/20 focus-visible:ring-0 focus-visible:border-black shadow-none px-0" />
                </div>

                <Select value={country} onValueChange={(val) => { setCountry(val); setRegion(""); setProvincia(""); setDistrito(""); }}>
                  <SelectTrigger className="h-12 font-light rounded-none border-x-0 border-t-0 border-b border-black/20 focus-visible:ring-0 focus-visible:border-black shadow-none px-0 bg-transparent">
                    <SelectValue placeholder="Seleccione un país *" />
                  </SelectTrigger>
                  <SelectContent className="rounded-none">
                    <SelectItem value="pe">Perú</SelectItem>
                    <SelectItem value="cl">Chile</SelectItem>
                    <SelectItem value="mx">México</SelectItem>
                    <SelectItem value="co">Colombia</SelectItem>
                  </SelectContent>
                </Select>

                {country === "pe" && (
                  <>
                    <Select value={region} onValueChange={(val) => { setRegion(val); setProvincia(""); setDistrito(""); }}>
                      <SelectTrigger className="h-12 font-light rounded-none border-x-0 border-t-0 border-b border-black/20 focus-visible:ring-0 focus-visible:border-black shadow-none px-0 bg-transparent">
                        <SelectValue placeholder="Seleccione una región *" />
                      </SelectTrigger>
                      <SelectContent className="rounded-none max-h-60">
                        {regionOptions.map(opt => (
                          <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>

                    {region && provinciaOptions.length > 0 && (
                      <Select value={provincia} onValueChange={(val) => { setProvincia(val); setDistrito(""); }}>
                        <SelectTrigger className="h-12 font-light rounded-none border-x-0 border-t-0 border-b border-black/20 focus-visible:ring-0 focus-visible:border-black shadow-none px-0 bg-transparent">
                          <SelectValue placeholder="Seleccione una provincia *" />
                        </SelectTrigger>
                        <SelectContent className="rounded-none max-h-60">
                          {provinciaOptions.map(opt => (
                            <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}

                    {provincia && distritoOptions.length > 0 && (
                      <Select value={distrito} onValueChange={setDistrito}>
                        <SelectTrigger className="h-12 font-light rounded-none border-x-0 border-t-0 border-b border-black/20 focus-visible:ring-0 focus-visible:border-black shadow-none px-0 bg-transparent">
                          <SelectValue placeholder="Seleccione un distrito *" />
                        </SelectTrigger>
                        <SelectContent className="rounded-none max-h-60">
                          {distritoOptions.map(d => (
                            <SelectItem key={d} value={d}>{d}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  </>
                )}

                <Input type="text" onFocus={(e) => (e.target.type = "date")} onBlur={(e) => (e.target.value === "" ? e.target.type = "text" : null)} placeholder="Fecha de nacimiento" className="h-12 font-normal rounded-none border-x-0 border-t-0 border-b border-black/20 focus-visible:ring-0 focus-visible:border-black shadow-none px-0" />

                <Input type="tel" inputMode="numeric" placeholder="+ Teléfono *" required value={phone} onChange={e => setPhone(e.target.value)} className="h-12 font-normal rounded-none border-x-0 border-t-0 border-b border-black/20 focus-visible:ring-0 focus-visible:border-black shadow-none px-0" />

                <Input type="email" value={email} readOnly className="h-12 font-light rounded-none border-x-0 border-t-0 border-b border-black/20 focus-visible:ring-0 shadow-none px-0 text-black/60" />

                <div className="relative">
                  <Input
                    type={showPassword ? "text" : "password"}
                    placeholder="Introduce una contraseña *"
                    required
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    className="h-12 font-light rounded-none border-x-0 border-t-0 border-b border-black/20 focus-visible:ring-0 focus-visible:border-black shadow-none px-0 pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-0 top-1/2 -translate-y-1/2 text-black/40 hover:text-black/60"
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>

                <div className="text-[11px] text-black/60 space-y-4 pt-6">
                  <p>Al crear una cuenta, aceptas los <Link href="/terminos" className="underline text-black font-medium">Términos y condiciones</Link>, y la <Link href="/politica-privacidad" className="underline text-black font-medium">Política de privacidad y cookies</Link> de Nezus.</p>

                  <div className="flex items-start space-x-3">
                    <Checkbox id="marketing" className="mt-1 rounded border-black/30" />
                    <label htmlFor="marketing" className="leading-relaxed -mt-0.5">

                      Sí, me gustaría unirme al Club Nezus y recibir correos electrónicos y comunicaciones suyas sobre su negocio, nuevas ofertas y los términos y políticas del Club Nezus. <br /><br />
                      Al hacerlo, serás el primero en enterarte de nuevos lanzamientos de productos, promociones, eventos y mucho más.
                    </label>
                  </div>
                </div>

                <Button type="submit" disabled={isSubmitting} className="w-full h-14 bg-black text-white hover:bg-black/90 rounded-none text-sm font-medium mt-8 transition-colors">
                  {isSubmitting ? "REGISTRANDO..." : "REGISTRAR"}
                </Button>

                <button
                  type="button"
                  onClick={() => setModalStep(1)}
                  className="text-xs text-black/70 hover:text-black font-medium mt-6 block"
                >
                  Inicia sesión o utiliza otro correo electrónico {'>'}
                </button>
              </form>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </section>
  )
}
