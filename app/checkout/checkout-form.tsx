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
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Email */}
        <div className="min-w-0 space-y-1.5 md:col-span-2">
          <label htmlFor="co-email" className="block text-[13px] font-normal text-black/85">
            Correo electrónico *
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
            className="w-full min-w-0 h-12 px-3 border border-black/25 focus:border-black focus:outline-none read-only:bg-black/5 read-only:text-black/55 transition-colors placeholder:text-black/55 text-base md:text-sm rounded-none bg-white"
          />
          {!isGuest && (
            <p id="co-email-hint" className="text-xs text-black/70 wrap-anywhere">
              Conectado como {email}
            </p>
          )}
        </div>

        {/* Full Name */}
        <div className="min-w-0 space-y-1.5 md:col-span-2">
          <label htmlFor="co-name" className="block text-[13px] font-normal text-black/85">
            Nombre completo *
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
            className="w-full min-w-0 h-12 px-3 border border-black/25 focus:border-black focus:outline-none transition-colors placeholder:text-black/55 text-base md:text-sm rounded-none bg-white"
          />
        </div>

        {/* Celular / WhatsApp */}
        <div className="min-w-0 space-y-1.5 md:col-span-2">
          <label htmlFor="co-phone" className="block text-[13px] font-normal text-black/85">
            Celular / WhatsApp *
          </label>
          <input
            id="co-phone"
            name="tel"
            type="tel"
            autoComplete="tel-national"
            inputMode="tel"
            pattern={String.raw`[0-9 +\(\)\-]{6,20}`}
            title="Ingresa un número de celular válido"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Ej. 987654321"
            className="w-full min-w-0 h-12 px-3 border border-black/25 focus:border-black focus:outline-none transition-colors placeholder:text-black/55 text-base md:text-sm rounded-none bg-white"
          />
        </div>

        {/* Cascading Location Selectors */}
        <div className="min-w-0 space-y-1.5 md:col-span-2">
          <label htmlFor="co-region" className="block text-[13px] font-normal text-black/85">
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
            <SelectTrigger id="co-region" aria-required="true" className="w-full min-w-0 px-3 border border-black/25 rounded-none bg-white data-[size=default]:h-auto shadow-none text-base md:text-sm focus:ring-0 focus:border-black data-placeholder:text-black/70 whitespace-normal h-auto min-h-12 text-left [&>span]:min-w-0 [&>span]:line-clamp-none">
              <SelectValue placeholder="Elige departamento" />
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
        <div className="min-w-0 space-y-1.5">
          <label htmlFor="co-province" className="block text-[13px] font-normal text-black/85">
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
            <SelectTrigger id="co-province" aria-required="true" className="w-full min-w-0 px-3 border border-black/25 rounded-none bg-white data-[size=default]:h-auto shadow-none text-base md:text-sm focus:ring-0 focus:border-black data-placeholder:text-black/70 whitespace-normal h-auto min-h-12 text-left [&>span]:min-w-0 [&>span]:line-clamp-none disabled:opacity-80 disabled:bg-black/[0.025]">
              <SelectValue placeholder="Elige provincia" />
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
        <div className="min-w-0 space-y-1.5">
          <label htmlFor="co-district" className="block text-[13px] font-normal text-black/85">
            Distrito *
          </label>
          <Select
            value={distritoKey}
            disabled={!provinciaKey}
            onValueChange={setDistritoKey}
          >
            <SelectTrigger id="co-district" aria-required="true" className="w-full min-w-0 px-3 border border-black/25 rounded-none bg-white data-[size=default]:h-auto shadow-none text-base md:text-sm focus:ring-0 focus:border-black data-placeholder:text-black/70 whitespace-normal h-auto min-h-12 text-left [&>span]:min-w-0 [&>span]:line-clamp-none disabled:opacity-80 disabled:bg-black/[0.025]">
              <SelectValue placeholder="Elige distrito" />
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
        <div className="min-w-0 space-y-1.5 md:col-span-2">
          <label htmlFor="co-address" className="block text-[13px] font-normal text-black/85">
            Dirección completa *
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
            className="w-full min-w-0 h-12 px-3 border border-black/25 focus:border-black focus:outline-none transition-colors placeholder:text-black/55 text-base md:text-sm rounded-none bg-white"
          />
        </div>

        {/* Notes */}
        <div className="min-w-0 space-y-1.5 md:col-span-2">
          <label htmlFor="co-notes" className="block text-[13px] font-normal text-black/85">
            Notas del pedido (opcional)
          </label>
          <textarea
            id="co-notes"
            name="notes"
            maxLength={500}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Instrucciones especiales para el repartidor o detalles del pedido."
            className="w-full h-24 p-4 border border-black/25 focus:border-black focus:outline-none transition-colors placeholder:text-black/55 text-base md:text-sm rounded-none resize-none bg-white"
          />
        </div>
      </div>
    </div>
  )
}
