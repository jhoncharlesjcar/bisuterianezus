import type { Metadata } from "next"
import { Header } from "@/components/layout/header"
import { getLegalBusinessInfo, COMPLAINT_RESPONSE_BUSINESS_DAYS } from "@/lib/legal"
import { ComplaintForm } from "./complaint-form"

export const metadata: Metadata = {
    title: "Libro de Reclamaciones",
    description: "Registra un reclamo o una queja sobre tu compra en Nezus. Libro de Reclamaciones Virtual conforme a la Ley 29571.",
    alternates: { canonical: "/libro-reclamaciones" },
}

export default function LibroReclamacionesPage() {
    const provider = getLegalBusinessInfo()

    return (
        <main className="min-h-screen bg-[#FAFAFA] text-black">
            <Header variant="solid" />
            <div className="pt-32 pb-24">
                <div className="container mx-auto px-4 max-w-3xl">
                    <div className="mb-10">
                        <h1 className="text-4xl md:text-5xl font-serif font-light tracking-tight mb-4">Libro de Reclamaciones</h1>
                        <p className="text-black/60 font-light leading-relaxed">
                            Conforme al Código de Protección y Defensa del Consumidor (Ley 29571), Nezus cuenta con un
                            Libro de Reclamaciones Virtual. Te responderemos en un plazo máximo de {COMPLAINT_RESPONSE_BUSINESS_DAYS} días
                            hábiles al correo que indiques.
                        </p>
                    </div>

                    <section aria-labelledby="provider-heading" className="bg-white border border-black/5 p-6 mb-8 text-sm">
                        <h2 id="provider-heading" className="text-xs font-bold uppercase tracking-widest text-black/70 mb-4">
                            Datos del proveedor
                        </h2>
                        <dl className="grid sm:grid-cols-[140px_1fr] gap-x-4 gap-y-2 font-light">
                            <dt className="text-black/50">Razón social</dt>
                            <dd>{provider.businessName || "—"}</dd>
                            <dt className="text-black/50">RUC</dt>
                            <dd>{provider.ruc || "—"}</dd>
                            <dt className="text-black/50">Domicilio</dt>
                            <dd>{provider.address || "—"}</dd>
                        </dl>
                    </section>

                    <ComplaintForm provider={provider} />

                    <div className="mt-10 text-xs text-black/50 font-light leading-relaxed space-y-2">
                        <p>
                            <strong className="font-medium text-black/70">Reclamo:</strong> disconformidad relacionada con los productos o servicios.{" "}
                            <strong className="font-medium text-black/70">Queja:</strong> disconformidad no relacionada con los productos o servicios, o malestar respecto a la atención al público.
                        </p>
                        <p>
                            La formulación del reclamo no impide acudir a otras vías de solución de controversias ni es requisito previo para
                            interponer una denuncia ante el INDECOPI.
                        </p>
                    </div>
                </div>
            </div>
        </main>
    )
}
