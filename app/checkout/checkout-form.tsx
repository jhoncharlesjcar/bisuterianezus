"use client"

import { useMemo } from "react"
import { peruLocations } from "@/lib/peru-locations"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

interface CheckoutFormProps {
  fullName: string
  setFullName: (val: string) => void
  email: string
  setEmail: (val: string) => void
  isGuest: boolean
  phone: string
  setPhone: (val: string) => void
  address: string
  setAddress: (val: string) => void
  notes: string
  setNotes: (val: string) => void
  regionKey: string
  setRegionKey: (val: string) => void
  provinciaKey: string
  setProvinciaKey: (val: string) => void
  distritoKey: string
  setDistritoKey: (val: string) => void
}

export function CheckoutForm({
  fullName,
  setFullName,
  email,
  setEmail,
  isGuest,
  phone,
  setPhone,
  address,
  setAddress,
  notes,
  setNotes,
  regionKey,
  setRegionKey,
  provinciaKey,
  setProvinciaKey,
  distritoKey,
  setDistritoKey,
}: CheckoutFormProps) {
  
  // Derived location options
  const regionOptions = useMemo(() => {
    return Object.entries(peruLocations.regions).map(([key, val]) => ({
      value: key,
      label: val.label,
      code: val.code,
    }))
  }, [])

  const provinciaOptions = useMemo(() => {
    if (!regionKey || !peruLocations.regions[regionKey]) return []
    return Object.entries(peruLocations.regions[regionKey].provincias).map(([key, val]) => ({
      value: key,
      label: val.label,
      code: val.code,
    }))
  }, [regionKey])

  const distritoOptions = useMemo(() => {
    if (!regionKey || !provinciaKey || !peruLocations.regions[regionKey]?.provincias[provinciaKey]) return []
    return peruLocations.regions[regionKey].provincias[provinciaKey].distritosWithUbigeo
  }, [regionKey, provinciaKey])

  return (
    <div className="space-y-6">
      <div className="grid md:grid-cols-2 gap-4">
        {/* Email */}
        <div className="space-y-2 md:col-span-2">
          <label htmlFor="co-email" className="text-[10px] font-bold uppercase tracking-widest text-black/60">
            Correo Electrónico *
          </label>
          <input
            id="co-email"
            name="email"
            type="email"
            autoComplete="email"
            inputMode="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            readOnly={!isGuest}
            aria-describedby={!isGuest ? "co-email-hint" : undefined}
            placeholder="Ej. maria@example.com"
            className="w-full h-12 px-4 border border-black/10 focus:border-black focus:outline-none read-only:bg-black/5 read-only:text-black/55 transition-colors text-sm rounded-none bg-white"
          />
          {!isGuest && (
            <p id="co-email-hint" className="text-[10px] text-black/45 italic leading-none">
              Conectado como {email}
            </p>
          )}
        </div>

        {/* Full Name */}
        <div className="space-y-2 md:col-span-2">
          <label htmlFor="co-name" className="text-[10px] font-bold uppercase tracking-widest text-black/60">
            Nombre Completo *
          </label>
          <input
            id="co-name"
            name="name"
            type="text"
            autoComplete="name"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Ej. María García"
            className="w-full h-12 px-4 border border-black/10 focus:border-black focus:outline-none transition-colors text-sm rounded-none bg-white"
          />
        </div>

        {/* Celular / WhatsApp */}
        <div className="space-y-2 md:col-span-2">
          <label htmlFor="co-phone" className="text-[10px] font-bold uppercase tracking-widest text-black/60">
            Celular / WhatsApp *
          </label>
          <input
            id="co-phone"
            name="tel"
            type="tel"
            autoComplete="tel-national"
            inputMode="tel"
            pattern="[0-9 +()-]{6,20}"
            title="Ingresa un número de celular válido"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Ej. 987654321"
            className="w-full h-12 px-4 border border-black/10 focus:border-black focus:outline-none transition-colors text-sm rounded-none bg-white"
          />
        </div>

        {/* Cascading Location Selectors */}
        <div className="space-y-2 md:col-span-2">
          <label htmlFor="co-region" className="text-[10px] font-bold uppercase tracking-widest text-black/60">
            Departamento *
          </label>
          <Select
            value={regionKey}
            onValueChange={(val) => {
              setRegionKey(val)
              setProvinciaKey("")
              setDistritoKey("")
            }}
          >
            <SelectTrigger id="co-region" aria-required="true" className="w-full h-12 px-4 border border-black/10 rounded-none bg-white text-sm focus:ring-0 focus:border-black">
              <SelectValue placeholder="Selecciona tu departamento" />
            </SelectTrigger>
            <SelectContent className="rounded-none max-h-60">
              {regionOptions.map((opt) => (
                <SelectItem key={opt.value} value={opt.value} className="rounded-none">
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Province Select */}
        <div className="space-y-2">
          <label htmlFor="co-province" className="text-[10px] font-bold uppercase tracking-widest text-black/60">
            Provincia *
          </label>
          <Select
            value={provinciaKey}
            disabled={!regionKey}
            onValueChange={(val) => {
              setProvinciaKey(val)
              setDistritoKey("")
            }}
          >
            <SelectTrigger id="co-province" aria-required="true" className="w-full h-12 px-4 border border-black/10 rounded-none bg-white text-sm focus:ring-0 focus:border-black disabled:opacity-50">
              <SelectValue placeholder="Selecciona tu provincia" />
            </SelectTrigger>
            <SelectContent className="rounded-none max-h-60">
              {provinciaOptions.map((opt) => (
                <SelectItem key={opt.value} value={opt.value} className="rounded-none">
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* District Select */}
        <div className="space-y-2">
          <label htmlFor="co-district" className="text-[10px] font-bold uppercase tracking-widest text-black/60">
            Distrito *
          </label>
          <Select
            value={distritoKey}
            disabled={!provinciaKey}
            onValueChange={setDistritoKey}
          >
            <SelectTrigger id="co-district" aria-required="true" className="w-full h-12 px-4 border border-black/10 rounded-none bg-white text-sm focus:ring-0 focus:border-black disabled:opacity-50">
              <SelectValue placeholder="Selecciona tu distrito" />
            </SelectTrigger>
            <SelectContent className="rounded-none max-h-60">
              {distritoOptions.map((opt) => (
                <SelectItem key={opt.code} value={opt.code} className="rounded-none">
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Detailed Address Line */}
        <div className="space-y-2 md:col-span-2">
          <label htmlFor="co-address" className="text-[10px] font-bold uppercase tracking-widest text-black/60">
            Dirección Completa *
          </label>
          <input
            id="co-address"
            name="street-address"
            type="text"
            autoComplete="street-address"
            required
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Ej. Av. Brasil 3500 Dpto 402"
            className="w-full h-12 px-4 border border-black/10 focus:border-black focus:outline-none transition-colors text-sm rounded-none bg-white"
          />
        </div>

        {/* Notes */}
        <div className="space-y-2 md:col-span-2">
          <label htmlFor="co-notes" className="text-[10px] font-bold uppercase tracking-widest text-black/60">
            Notas del Pedido (Opcional)
          </label>
          <textarea
            id="co-notes"
            name="notes"
            maxLength={500}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Instrucciones especiales para el repartidor o detalles del pedido."
            className="w-full h-24 p-4 border border-black/10 focus:border-black focus:outline-none transition-colors text-sm rounded-none resize-none bg-white"
          />
        </div>
      </div>
    </div>
  )
}
