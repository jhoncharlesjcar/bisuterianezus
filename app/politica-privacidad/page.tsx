import { LegalPage } from "@/components/layout/legal-page"
import { CookieSettingsButton } from "@/components/layout/cookie-banner"

export default function PoliticaPrivacidad() {
    return (
        <LegalPage title="Política de Privacidad" updated="Diciembre 2026">
            <section>
                <h2>1. Información que recopilamos</h2>
                <p>En Nezus Bisutería Fina, recopilamos información personal que usted nos proporciona voluntariamente al registrarse en el sitio, realizar un pedido, suscribirse a nuestro boletín o comunicarse con nosotros. Esta información puede incluir:</p>
                <ul>
                    <li>Nombre y apellidos</li>
                    <li>Dirección de correo electrónico</li>
                    <li>Número de teléfono</li>
                    <li>Dirección de envío y facturación</li>
                    <li>Información de pago (procesada de forma segura por nuestros proveedores)</li>
                </ul>
            </section>

            <section>
                <h2>2. Uso de su información</h2>
                <p>Utilizamos la información recopilada para los siguientes propósitos:</p>
                <ul>
                    <li>Procesar y entregar sus pedidos</li>
                    <li>Enviarle actualizaciones sobre el estado de su compra</li>
                    <li>Responder a sus consultas y brindar servicio al cliente</li>
                    <li>Personalizar su experiencia de compra</li>
                    <li>Enviarle boletines y ofertas especiales (solo si ha dado su consentimiento)</li>
                </ul>
            </section>

            <section>
                <h2>3. Protección de datos</h2>
                <p>Implementamos medidas de seguridad para proteger su información personal. Sus datos de pago se procesan a través de pasarelas seguras y no almacenamos información confidencial de tarjetas de crédito en nuestros servidores.</p>
            </section>

            <section>
                <h2>4. Compartir información</h2>
                <p>No vendemos, intercambiamos ni transferimos su información personal a terceros, excepto en los casos necesarios para proporcionar nuestros servicios (por ejemplo, empresas de envío o procesadores de pago), quienes están obligados a mantener la confidencialidad de sus datos.</p>
            </section>

            <section>
                <h2 id="cookies">5. Cookies</h2>
                <p>Usamos cookies necesarias para que el sitio funcione (mantener su sesión y los artículos de su carrito); no requieren consentimiento porque sin ellas la tienda no puede operar.</p>
                <p>Solo si usted las acepta, usamos además cookies de medición y publicidad (por ejemplo Google Analytics o los píxeles de Meta y TikTok) para entender el uso del sitio y mostrarle anuncios relevantes. Si elige &quot;Solo necesarias&quot;, esas herramientas no se cargan.</p>
                <p>
                    <CookieSettingsButton className="inline-flex min-h-11 max-w-full items-center text-left text-black underline underline-offset-4 hover:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-4" />
                </p>
            </section>

            <section>
                <h2>6. Sus derechos</h2>
                <p>Usted tiene derecho a acceder, corregir o eliminar su información personal. Si desea ejercer estos derechos o tiene preguntas sobre nuestra política de privacidad, contáctenos en niezusbisuteria@gmail.com.</p>
            </section>
        </LegalPage>
    )
}
