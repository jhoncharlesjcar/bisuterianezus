import { SiWhatsapp } from "@icons-pack/react-simple-icons"
import { Mail, MapPin } from "lucide-react"
import { BRAND_CONTACT, type StoreContact } from "@/lib/store-contact"
import styles from "./contact-details.module.css"

// Keep the store's precise pin unless the address changes in Configuración.
const storeMap = "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d243.83190837711345!2d-77.07198562984713!3d-12.09088078789748!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x9105c9a6e5b6267f%3A0xb2d20716b1830baa!2s06000%20Jr%2C%20Jir%C3%B3n%20Jos%C3%A9%20G%C3%A1lvez%20444%2C%20Magdalena%20del%20Mar%2015086!5e0!3m2!1ses-419!2spe!4v1780170831941!5m2!1ses-419!2spe"

export function ContactDetails({ contact }: { contact: StoreContact }) {
  const location = encodeURIComponent(contact.address)
  const channels = [
    { icon: SiWhatsapp, label: "Asesoría por WhatsApp", value: contact.phoneDisplay, href: contact.whatsappUrl },
    { icon: Mail, label: "Correo electrónico", value: contact.email, href: `mailto:${contact.email}` },
    { icon: MapPin, label: "Ubicación", value: contact.address, href: `https://www.google.com/maps/search/?api=1&query=${location}` },
  ]

  return (
    <div className={styles.details}>
      {channels.map(({ icon: Icon, label, value, href }) => (
        <a
          key={label}
          href={href}
          className={styles.channel}
          target={href.startsWith("https:") ? "_blank" : undefined}
          rel="noopener noreferrer"
        >
          <span className={styles.icon} aria-hidden><Icon size={18} strokeWidth={1.5} /></span>
          <span>
            <strong className="block font-semibold">{label}</strong>
            <span className={styles.value}>{value}</span>
          </span>
        </a>
      ))}
      <iframe
        className={styles.map}
        title="Ubicación de la tienda Nezus"
        src={contact.address === BRAND_CONTACT.address ? storeMap : `https://www.google.com/maps?q=${location}&output=embed`}
        loading="lazy"
        allowFullScreen
      />
    </div>
  )
}
