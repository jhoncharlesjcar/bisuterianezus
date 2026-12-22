import { Check } from "lucide-react"
import { useId } from "react"

const tiers = [
  { key: "bronze", name: "Bronce", minimum: null, color: "text-[#ad6742]" },
  { key: "silver", name: "Plata", minimum: 250, color: "text-[#a7aab0]" },
  { key: "gold", name: "Oro", minimum: 600, color: "text-[#dbac4e]" },
] as const

const benefits = [
  { label: "10 % de descuento al registrarte online", bronze: true, silver: true, gold: true },
  { label: "Novedades sobre colecciones y tendencias", bronze: true, silver: true, gold: true },
  { label: "Invitaciones a preventas exclusivas", bronze: true, silver: true, gold: true },
  { label: "Vale de cumpleaños con descuento", bronze: true, silver: true, gold: true },
  { label: "Eventos especiales", bronze: false, silver: true, gold: true },
  { label: "Envío estándar gratuito", bronze: false, silver: true, gold: true },
  { label: "Recompensa según el nivel", bronze: false, silver: "Cupón especial", gold: "Regalo oro" },
]

function TierLabel({ tier }: { tier: typeof tiers[number] }) {
  const reflection = useId()
  return (
    <>
      <svg viewBox="0 0 44 64" aria-hidden="true" className={`mx-auto mb-3 h-[88px] md:h-16 ${tier.color}`}>
        <defs>
          <linearGradient id={reflection} x1="0" y1="0" x2="1" y2=".5">
            <stop stopColor="#281511" />
            <stop offset=".2" stopColor="currentColor" />
            <stop offset=".42" stopColor="#fff" />
            <stop offset=".47" stopColor="currentColor" />
            <stop offset=".68" stopColor="#503d33" />
            <stop offset=".8" stopColor="currentColor" />
            <stop offset="1" stopColor="#fff" />
          </linearGradient>
        </defs>
        <path fill="currentColor" d="M9 1h26l8 9v44l-8 9H9l-8-9V10Z" />
        <path fill={`url(#${reflection})`} opacity=".65" d="M9 1h26l8 9v44l-8 9H9l-8-9V10Z" />
        <g fill="#fff">
          <path opacity=".85" d="M1 10 9 1l5 11-7 12ZM30 12l5-11 8 9-6 14ZM7 40l7 12-5 10-8-8Z" />
          <path opacity=".55" d="M9 1h26L22 7ZM7 24l7-12h16L14 52 7 40ZM30 52l7-12 6 14-8 9Z" />
          <path opacity=".75" d="M1 10l6 30-6 14ZM14 52l16-40 7 28ZM9 63l13-6 13 6Z" />
          <path opacity=".28" d="M37 24l6-14v44ZM14 12l8-5 8 5ZM14 52h16l-8 5Z" />
        </g>
        <path opacity=".32" d="M9 1l13 6-8 5ZM30 12l7 12-4 2ZM43 10l-6 30V24ZM1 54l6-14 2 23ZM35 63l-13-6 8-5ZM7 24l5 12-5 4Z" />
        <path fill="none" stroke="currentColor" d="M9 1h26l8 9v44l-8 9H9l-8-9V10Z" />
      </svg>
      <span className="block font-semibold">{tier.name}</span>
      <span className="block font-normal md:min-h-[1.4em]">{tier.minimum && `Desde S/ ${tier.minimum}`}</span>
    </>
  )
}

export function ClubBenefits() {
  return (
    <section className="bg-white px-[15px] pt-[34px] pb-6 text-center text-sm leading-[1.4] lg:pt-[55px]" aria-labelledby="ventajas">
      <h2 id="ventajas" className="campaign-title">Ventajas exclusivas del Club Nezus</h2>
      <p className="mx-auto mt-2 max-w-xl text-pretty">Descubre las ventajas que recibes en cada nivel.</p>
      <table aria-labelledby="ventajas" className="mx-auto mt-11 hidden w-full max-w-5xl table-fixed md:table">
        <thead>
          <tr className="border-b border-black/35">
            <th scope="col" className="w-[34%] pb-5 text-left align-bottom font-semibold">Recompensas</th>
            {tiers.map(tier => (
              <th key={tier.key} scope="col" className="pb-5 align-top"><TierLabel tier={tier} /></th>
            ))}
          </tr>
        </thead>
        <tbody>
          {benefits.map(benefit => (
            <tr key={benefit.label} className="h-[57px] border-b border-black/10 last:border-0">
              <th scope="row" className="py-2 pr-5 text-left font-normal">{benefit.label}</th>
              {tiers.map(({ key }) => (
                <td key={key}>
                  {typeof benefit[key] === "string" ? benefit[key] : benefit[key] ? (
                    <><Check className="mx-auto size-5" strokeWidth={1.25} aria-hidden /><span className="sr-only">Incluido</span></>
                  ) : <span className="sr-only">No incluido</span>}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <div className="mx-auto mt-3 max-w-sm divide-y divide-black/10 px-3 md:hidden">
        {tiers.map(tier => (
          <div key={tier.key} className="py-8 last:pb-3">
            <h3 className="font-sans text-sm tracking-[0.025rem]"><TierLabel tier={tier} /></h3>
            <ul className="mt-5 space-y-3.5">
              {benefits.map(benefit => {
                const value = benefit[tier.key]
                return value && (
                  <li key={benefit.label} className="relative px-5 text-balance">
                    <Check className="absolute left-0 top-1/2 size-4 -translate-y-1/2" strokeWidth={1.25} aria-hidden />
                    {typeof value === "string" ? value : benefit.label}
                  </li>
                )
              })}
            </ul>
          </div>
        ))}
      </div>
    </section>
  )
}
