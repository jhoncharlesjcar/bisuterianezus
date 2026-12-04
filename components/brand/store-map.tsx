"use client"

import { MapPin, Phone, Clock, Navigation } from "lucide-react"
import { useStoreContact } from "@/hooks/use-site-config"

export function StoreMap() {
  // Same address and phone as the footer (Panel → Configuración, brand values as fallback)
  const contact = useStoreContact()
  const storeAddress = contact.address
  const googleMapsDirectionsUrl = "https://www.google.com/maps/dir/?api=1&destination=-12.0917,-77.0722&destination_place_id=Magdalena+del+Mar"

  return (
    <div className="w-full bg-white border border-black/10 overflow-hidden shadow-xs">
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Info Column */}
        <div className="lg:col-span-5 p-6 md:p-8 flex flex-col justify-between space-y-6 bg-[#FAFAFA]">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <span className="text-[10px] font-bold tracking-[0.25em] text-[#D4AF37] uppercase">
                Tienda Física & Showroom
              </span>
            </div>
            <h3 className="font-serif text-2xl md:text-3xl font-light text-black mb-4">
              Visítanos en Magdalena
            </h3>
            <p className="text-black/60 text-xs md:text-sm font-light leading-relaxed mb-6">
              Ven a conocer nuestras colecciones de bisutería artesanal en persona. Prueba las piezas, recibe asesoría personalizada y descubre el brillo exclusivo de Nezus.
            </p>

            <div className="space-y-4 text-xs">
              <div className="flex items-start gap-3 text-black/80">
                <MapPin className="w-4 h-4 text-black shrink-0 mt-0.5" strokeWidth={1.5} />
                <span>{storeAddress}</span>
              </div>
              <div className="flex items-center gap-3 text-black/80">
                <Clock className="w-4 h-4 text-black shrink-0" strokeWidth={1.5} />
                <span>Lunes a Sábado: 10:30 AM – 7:30 PM</span>
              </div>
              <div className="flex items-center gap-3 text-black/80">
                <Phone className="w-4 h-4 text-black shrink-0" strokeWidth={1.5} />
                <a href={`tel:${contact.phoneE164}`} className="hover:underline underline-offset-4">{contact.phoneDisplay}</a>
              </div>
            </div>
          </div>

          <a
            href={googleMapsDirectionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 w-full h-12 bg-black text-white text-[10px] font-medium uppercase tracking-widest hover:bg-black/80 transition-colors rounded-none"
          >
            <Navigation className="w-3.5 h-3.5" />
            Cómo llegar con Google Maps
          </a>
        </div>

        {/* Map View Column */}
        <div className="lg:col-span-7 relative min-h-75 lg:min-h-100 bg-[#e5e3df]">
          <iframe
            title="Ubicación Tienda Nezus Magdalena del Mar"
            src="https://www.openstreetmap.org/export/embed.html?bbox=-77.0760%2C-12.0945%2C-77.0680%2C-12.0885&amp;layer=mapnik&amp;marker=-12.0917%2C-77.0722"
            className="w-full h-full min-h-75 lg:min-h-100 border-0"
            loading="lazy"
            allowFullScreen
          />
        </div>
      </div>
    </div>
  )
}
