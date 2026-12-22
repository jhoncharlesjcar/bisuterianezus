import type { Metadata } from "next"
import { LegalPage } from "@/components/layout/legal-page"
import { getSiteTexts } from "@/lib/site-texts-server"
import { parseLegalText, type LegalBlock } from "@/lib/legal-text"

export const metadata: Metadata = {
    title: "Términos y Condiciones",
    description: "Condiciones de compra, envíos y cambios de Nezus Bisutería.",
}

const DEFAULT_SHIPPING =
    "Realizamos envíos a nivel nacional en Perú a través de Olva Courier u otros transportistas designados. Los tiempos de entrega estimados son aproximados y pueden variar según la demanda o factores externos. Nezus no se hace responsable de las demoras una vez que el paquete es entregado al transportista."

const DEFAULT_RETURNS =
    "Por razones de higiene y salubridad, no aceptamos cambios ni devoluciones de aretes. Para otros productos, se aceptarán cambios dentro de los 7 días posteriores a la recepción si el producto presenta fallos de fabricación, siempre y cuando no haya sido usado y se conserve en su empaque original."

/** Text typed in Panel → Configuración (plain text, see lib/legal-text.ts) */
function LegalText({ blocks, heading: Heading = "h3" }: { blocks: LegalBlock[]; heading?: "h2" | "h3" }) {
    return (
        <>
            {blocks.map((block, i) =>
                block.type === "heading" ? (
                    <Heading key={i}>{block.text}</Heading>
                ) : block.type === "list" ? (
                    <ul key={i}>
                        {block.items.map((item, j) => <li key={j}>{item}</li>)}
                    </ul>
                ) : (
                    <p key={i} className="whitespace-pre-line">{block.text}</p>
                )
            )}
        </>
    )
}

function Policy({ text, fallback }: { text: string; fallback: string }) {
    const blocks = parseLegalText(text)
    return blocks.length > 0 ? <LegalText blocks={blocks} /> : <p>{fallback}</p>
}

/**
 * Terms, shipping and returns from Panel → Configuración. A field left empty keeps the
 * store's original text, so the page is never blank.
 */
export default async function TerminosYCondiciones() {
    const texts = await getSiteTexts()
    const customTerms = parseLegalText(texts.terms)

    return (
        <LegalPage title="Términos y Condiciones" updated={customTerms.length === 0 ? "Marzo 2026" : undefined}>
            {customTerms.length > 0 ? (
                <section>
                    <LegalText blocks={customTerms} heading="h2" />
                </section>
            ) : (
                <>
                    <section>
                        <h2>1. Aceptación de los Términos</h2>
                        <p>Al acceder y utilizar el sitio web de Nezus Bisutería Fina (en adelante, &quot;Nezus&quot;), usted acepta estar sujeto a estos términos y condiciones. Si no está de acuerdo con alguno de ellos, le solicitamos que no utilice nuestro servicio.</p>
                    </section>

                    <section>
                        <h2>2. Propiedad Intelectual</h2>
                        <p>Todo el contenido incluido en este sitio web, como texto, gráficos, logotipos, imágenes y diseño de accesorios, es propiedad exclusiva de Nezus y sus proveedores, y está protegido por las leyes internacionales y peruanas de derechos de autor. Queda estrictamente prohibida su reproducción sin autorización por escrito.</p>
                    </section>

                    <section>
                        <h2>3. Productos y Precios</h2>
                        <p>Nos esforzamos por mostrar con precisión las características, texturas y colores de nuestros productos. Sin embargo, no podemos garantizar que la visualización en su monitor sea exacta.</p>
                        <ul>
                            <li>Los precios están expresados en Soles Peruanos (S/) e incluyen IGV.</li>
                            <li>Nezus se reserva el derecho de modificar los precios en cualquier momento sin previo aviso.</li>
                            <li>Todas las compras están sujetas a la disponibilidad del producto en inventario.</li>
                        </ul>
                    </section>
                </>
            )}

            <section>
                <h2>{customTerms.length > 0 ? "Envíos" : "4. Políticas de Envío"}</h2>
                <Policy text={texts.shipping} fallback={DEFAULT_SHIPPING} />
            </section>

            <section>
                <h2>{customTerms.length > 0 ? "Cambios y devoluciones" : "5. Cambios y Devoluciones"}</h2>
                <Policy text={texts.returns} fallback={DEFAULT_RETURNS} />
            </section>

            {customTerms.length === 0 && (
                <>
                    <section>
                        <h2>6. Modificaciones de los Términos</h2>
                        <p>Nezus se reserva el derecho de actualizar o modificar estos Términos y Condiciones en cualquier momento sin previo aviso. Le recomendamos revisar esta página periódicamente para informarse sobre cualquier cambio.</p>
                    </section>

                    <section>
                        <h2>7. Legislación y Jurisdicción</h2>
                        <p>Estos términos se rigen e interpretan de acuerdo con las leyes de la República del Perú. Cualquier disputa relacionada con estos términos estará sujeta a la jurisdicción exclusiva de los tribunales de Lima.</p>
                    </section>
                </>
            )}
        </LegalPage>
    )
}
