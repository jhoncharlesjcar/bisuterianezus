"use client"

import { MapPin, Phone, Clock } from "lucide-react"
import { useStoreContact } from "@/hooks/use-site-config"

export function StoreMap() {
  const contact = useStoreContact()
  const directions = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(contact.address)}`

  return (
    <div className="grid items-stretch bg-[#f2efe9] lg:grid-cols-2">
      <div className="mx-auto flex max-w-[540px] flex-col justify-center px-[15px] py-[42px] sm:px-[34px] lg:py-[68px]">
        <p className="collection-caption">Tienda física y showroom</p>
        <h2 className="campaign-title mt-3">Visítanos en Magdalena</h2>
        <p className="campaign-copy mt-6">
          Ven a conocer nuestras colecciones de bisutería artesanal en persona. Prueba las piezas,
          recibe asesoría personalizada y descubre el brillo exclusivo de Nezus.
        </p>
        <address className="mt-7 space-y-3.5 text-sm leading-[1.5] not-italic">
          <div className="flex items-start gap-3">
            <MapPin className="mt-0.5 size-[18px] shrink-0" strokeWidth={1.4} aria-hidden />
            <span className="wrap-anywhere">{contact.address}</span>
          </div>
          <div className="flex items-start gap-3">
            <Clock className="mt-0.5 size-[18px] shrink-0" strokeWidth={1.4} aria-hidden />
            <span>Lunes a sábado de 10:30 a. m. a 7:30 p. m.</span>
          </div>
          <a href={`tel:${contact.phoneE164}`} className="flex min-h-11 w-fit items-center gap-3 underline underline-offset-4 hover:opacity-70 focus-visible:outline-2">
            <Phone className="size-[18px] shrink-0" strokeWidth={1.4} aria-hidden />
            {contact.phoneDisplay}
          </a>
        </address>
        <a
          href={directions}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-6 inline-flex min-h-11 w-[230px] max-w-full items-center justify-center border border-black bg-black px-4 py-2 text-center text-base font-medium leading-[1.4] text-white transition-colors duration-300 hover:bg-white hover:text-black focus-visible:outline-2 focus-visible:outline-offset-4 active:bg-neutral-200 active:text-black"
        >
          Cómo llegar<span className="sr-only"> con Google Maps (abre en otra pestaña)</span>
        </a>
      </div>
      <iframe
        title="Ubicación de la tienda Nezus en Magdalena del Mar"
        src="https://www.openstreetmap.org/export/embed.html?bbox=-77.0760%2C-12.0945%2C-77.0680%2C-12.0885&amp;layer=mapnik&amp;marker=-12.0917%2C-77.0722"
        className="h-full min-h-[320px] w-full border-0 bg-[#e5e3df] lg:min-h-[480px]"
        loading="lazy"
        allowFullScreen
      />
    </div>
  )
}
