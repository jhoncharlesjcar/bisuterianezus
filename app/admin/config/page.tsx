"use client"

import { useState, useEffect } from "react"
import { clientCache, CACHE_KEYS } from "@/lib/cache"
import { 
    Settings, 
    Save, 
    Globe, 
    MessageCircle, 
    Instagram, 
    Facebook, 
    Mail, 
    MapPin, 
    FileText,
    Loader2,
    CheckCircle2,
    AlertCircle,
    Music2,
    Truck
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { toast } from "sonner"

interface SiteConfig {
    whatsapp_number: string
    contact_email: string
    instagram_url: string
    facebook_url: string
    tiktok_url: string
    address: string
    shipping_policy: string
    return_policy: string
    terms_conditions: string
    popup_active: boolean
    popup_title: string
    popup_content: string
    popup_image_url: string
    popup_link: string
    announcement_messages: string[]
    free_shipping_threshold: string
    shipping_cost: string
    gift_wrap_enabled: boolean
    gift_wrap_price: string
    yape_number: string
    yape_holder: string
    bank_transfer_details: string
}

export default function ConfigPage() {
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [config, setConfig] = useState<SiteConfig>({
        whatsapp_number: "",
        contact_email: "",
        instagram_url: "",
        facebook_url: "",
        tiktok_url: "",
        address: "",
        shipping_policy: "",
        return_policy: "",
        terms_conditions: "",
        popup_active: false,
        popup_title: "",
        popup_content: "",
        popup_image_url: "",
        popup_link: "",
        announcement_messages: [],
        free_shipping_threshold: "100",
        shipping_cost: "10",
        gift_wrap_enabled: false,
        gift_wrap_price: "0",
        yape_number: "",
        yape_holder: "",
        bank_transfer_details: "",
    })

    useEffect(() => {
        fetchConfig()
    }, [])

    const fetchConfig = async () => {
        try {
            const res = await fetch("/api/admin/config")
            if (res.ok) {
                const data = await res.json()
                if (data.config) {
                    const cleanConfig = { 
                        whatsapp_number: "",
                        contact_email: "",
                        instagram_url: "",
                        facebook_url: "",
                        tiktok_url: "",
                        address: "",
                        shipping_policy: "",
                        return_policy: "",
                        terms_conditions: "",
                        popup_active: false,
                        popup_title: "",
                        popup_content: "",
                        popup_image_url: "",
                        popup_link: "",
                        announcement_messages: [],
                        yape_number: "",
                        yape_holder: "",
                        bank_transfer_details: "",
                        ...data.config,
                        free_shipping_threshold: String(data.config.free_shipping_threshold ?? "100"),
                        shipping_cost: String(data.config.shipping_cost ?? "10"),
                        gift_wrap_enabled: data.config.gift_wrap_enabled === true,
                        gift_wrap_price: String(data.config.gift_wrap_price ?? "0"),
                    }
                    // Asegurar que ningún campo sea null para evitar el error de React
                    Object.keys(cleanConfig).forEach(key => {
                        if (cleanConfig[key] === null) {
                            cleanConfig[key] = key === 'announcement_messages' ? [] : ""
                        }
                    })
                    setConfig(cleanConfig)
                }
            }
        } catch (error) {
            console.error("Error fetching config:", error)
        } finally {
            setLoading(false)
        }
    }

    const handleSave = async () => {
        setSaving(true)
        try {
            const res = await fetch("/api/admin/config", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(config)
            })

            if (res.ok) {
                // The storefront in this tab reads the new values instead of its 10-minute copy
                clientCache.invalidate(CACHE_KEYS.SITE_CONFIG)
                toast.success("Configuración actualizada correctamente")
            } else {
                const data = await res.json().catch(() => ({}))
                toast.error(data.error || "Error al guardar la configuración")
            }
        } catch (error) {
            toast.error("Error de conexión")
        } finally {
            setSaving(false)
        }
    }

    if (loading) {
        return (
            <div className="flex h-[60vh] items-center justify-center">
                <Loader2 className="h-8 w-8 text-black animate-spin" />
            </div>
        )
    }

    return (
        <div className="space-y-10 pb-20 admin-animate-in">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-black/5 pb-8">
                <div className="space-y-2">
                    <h1 className="text-4xl font-serif font-light tracking-tight text-black uppercase">Configuración <span className="font-semibold italic">CMS Nezus</span></h1>
                    <p className="text-black/60 text-xs font-bold uppercase tracking-[0.2em] mt-1">Canales de contacto, redes, anuncios y textos legales. El diseño y el SEO se editan en Experience Studio.</p>
                </div>
                <Button 
                    onClick={handleSave} 
                    disabled={saving}
                    className="admin-btn-primary min-w-[200px] h-14 gap-2 flex items-center justify-center"
                >
                    {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                    Guardar Cambios
                </Button>
            </div>

            <Tabs defaultValue="contact" className="w-full">
                <TabsList className="grid w-full grid-cols-1 sm:grid-cols-4 bg-black/5 p-1 rounded-none mb-10 h-auto gap-1">
                    <TabsTrigger value="contact" className="uppercase text-[9px] tracking-[0.15em] font-bold rounded-none py-3.5 data-[state=active]:bg-black data-[state=active]:text-white transition-all">Canales y Redes</TabsTrigger>
                    <TabsTrigger value="marketing" className="uppercase text-[9px] tracking-[0.15em] font-bold rounded-none py-3.5 data-[state=active]:bg-black data-[state=active]:text-white transition-all">Marketing y Banners</TabsTrigger>
                    <TabsTrigger value="commerce" className="uppercase text-[9px] tracking-[0.15em] font-bold rounded-none py-3.5 data-[state=active]:bg-black data-[state=active]:text-white transition-all">Envíos y Pagos</TabsTrigger>
                    <TabsTrigger value="legal" className="uppercase text-[9px] tracking-[0.15em] font-bold rounded-none py-3.5 data-[state=active]:bg-black data-[state=active]:text-white transition-all">Textos Legales</TabsTrigger>
                </TabsList>

                {/* TAB 2: CANALES Y REDES */}
                <TabsContent value="contact" className="space-y-8 mt-0 focus:outline-none">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                        {/* Canales de Contacto */}
                        <section className="admin-glass rounded-none p-8 space-y-6">
                            <div className="flex items-center gap-3 border-b border-black/5 pb-4">
                                <div className="h-10 w-10 bg-black flex items-center justify-center text-white">
                                    <Mail className="h-5 w-5" strokeWidth={1.5} />
                                </div>
                                <div>
                                    <h2 className="text-sm font-bold uppercase tracking-wider text-black">Canales de Atención</h2>
                                    <p className="text-[10px] text-black/60 uppercase tracking-widest mt-0.5">WhatsApp y datos de comunicación directa</p>
                                </div>
                            </div>

                            <div className="space-y-6">
                                <div className="space-y-2">
                                    <label htmlFor="cfg-whatsapp-business" className="text-[10px] uppercase tracking-[0.2em] text-black/60 font-bold">WhatsApp Business</label>
                                    <div className="relative">
                                        <MessageCircle className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-black/40" />
                                        <Input id="cfg-whatsapp-business" 
                                            value={config.whatsapp_number}
                                            onChange={(e) => setConfig({...config, whatsapp_number: e.target.value})}
                                            placeholder="Ej: +51935128673"
                                            className="admin-input pl-10"
                                        />
                                    </div>
                                    <p className="text-[9px] text-black/60 italic">Incluye el código de país. Utilizado para el checkout directo y botón flotante.</p>
                                </div>

                                <div className="space-y-2">
                                    <label htmlFor="cfg-email-de-soporte" className="text-[10px] uppercase tracking-[0.2em] text-black/60 font-bold">Email de Soporte</label>
                                    <div className="relative">
                                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-black/40" />
                                        <Input id="cfg-email-de-soporte" 
                                            value={config.contact_email}
                                            onChange={(e) => setConfig({...config, contact_email: e.target.value})}
                                            placeholder="soporte@nezus.com"
                                            className="admin-input pl-10"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label htmlFor="cfg-direccion-fisica" className="text-[10px] uppercase tracking-[0.2em] text-black/60 font-bold">Dirección Física</label>
                                    <div className="relative">
                                        <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-black/40" />
                                        <Input id="cfg-direccion-fisica" 
                                            value={config.address}
                                            onChange={(e) => setConfig({...config, address: e.target.value})}
                                            placeholder="Jr. José Gálvez 444 stand N°25 Magdalena del Mar, Lima, Perú"
                                            className="admin-input pl-10"
                                        />
                                    </div>
                                </div>
                            </div>
                        </section>

                        {/* Redes Sociales */}
                        <section className="admin-glass rounded-none p-8 space-y-6">
                            <div className="flex items-center gap-3 border-b border-black/5 pb-4">
                                <div className="h-10 w-10 bg-black flex items-center justify-center text-white">
                                    <Instagram className="h-5 w-5" strokeWidth={1.5} />
                                </div>
                                <div>
                                    <h2 className="text-sm font-bold uppercase tracking-wider text-black">Redes Sociales</h2>
                                    <p className="text-[10px] text-black/60 uppercase tracking-widest mt-0.5">Branding social y links de footer</p>
                                </div>
                            </div>

                            <div className="space-y-6">
                                <div className="space-y-2">
                                    <label htmlFor="cfg-instagram-url" className="text-[10px] uppercase tracking-[0.2em] text-black/60 font-bold">Instagram URL</label>
                                    <div className="relative">
                                        <Instagram className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-black/40" />
                                        <Input id="cfg-instagram-url" 
                                            value={config.instagram_url}
                                            onChange={(e) => setConfig({...config, instagram_url: e.target.value})}
                                            placeholder="https://instagram.com/tu_cuenta"
                                            className="admin-input pl-10"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label htmlFor="cfg-facebook-url" className="text-[10px] uppercase tracking-[0.2em] text-black/60 font-bold">Facebook URL</label>
                                    <div className="relative">
                                        <Facebook className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-black/40" />
                                        <Input id="cfg-facebook-url" 
                                            value={config.facebook_url}
                                            onChange={(e) => setConfig({...config, facebook_url: e.target.value})}
                                            placeholder="https://facebook.com/tu_pagina"
                                            className="admin-input pl-10"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label htmlFor="cfg-tiktok-url" className="text-[10px] uppercase tracking-[0.2em] text-black/60 font-bold">TikTok URL</label>
                                    <div className="relative">
                                        <Music2 className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-black/40" />
                                        <Input id="cfg-tiktok-url" 
                                            value={config.tiktok_url}
                                            onChange={(e) => setConfig({...config, tiktok_url: e.target.value})}
                                            placeholder="https://tiktok.com/@tu_cuenta"
                                            className="admin-input pl-10"
                                        />
                                    </div>
                                </div>
                            </div>
                        </section>
                    </div>
                </TabsContent>

                {/* TAB 3: MARKETING Y ANUNCIOS */}
                <TabsContent value="marketing" className="space-y-8 mt-0 focus:outline-none">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                        {/* Anuncios de Barra Superior */}
                        <section className="admin-glass rounded-none p-8 space-y-6">
                            <div className="flex items-center gap-3 border-b border-black/5 pb-4">
                                <div className="h-10 w-10 bg-black flex items-center justify-center text-white">
                                    <Globe className="h-5 w-5" strokeWidth={1.5} />
                                </div>
                                <div>
                                    <h2 className="text-sm font-bold uppercase tracking-wider text-black">Barra Superior Rotativa</h2>
                                    <p className="text-[10px] text-black/60 uppercase tracking-widest mt-0.5">Mensajes estacionales e incentivos</p>
                                </div>
                            </div>

                            <div className="space-y-4">
                                <div className="space-y-2">
                                    <label htmlFor="cfg-mensajes-uno-por-linea" className="text-[10px] uppercase tracking-[0.2em] text-black/60 font-bold">Mensajes (Uno por línea)</label>
                                    <Textarea id="cfg-mensajes-uno-por-linea" 
                                        value={config.announcement_messages?.join('\n')}
                                        onChange={(e) => setConfig({...config, announcement_messages: e.target.value.split('\n')})}
                                        placeholder="Envíos gratis a todo el Perú&#10;Pago Seguro vía WhatsApp&#10;Nueva Colección Estelar"
                                        className="admin-input min-h-[160px]"
                                    />
                                    <p className="text-[9px] text-black/60 italic">Cada línea aparecerá como un anuncio rotativo animado en la barra superior de la tienda.</p>
                                </div>
                            </div>
                        </section>

                        {/* Pop-up Promocional */}
                        <section className="admin-glass rounded-none p-8 space-y-6">
                            <div className="flex items-center justify-between border-b border-black/5 pb-4">
                                <div className="flex items-center gap-3">
                                    <div className="h-10 w-10 bg-black flex items-center justify-center text-white">
                                        <Settings className="h-5 w-5" strokeWidth={1.5} />
                                    </div>
                                    <div>
                                        <h2 className="text-sm font-bold uppercase tracking-wider text-black">Anuncio Pop-up</h2>
                                        <p className="text-[10px] text-black/60 uppercase tracking-widest mt-0.5">Ventana emergente promocional de entrada</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <span className="text-[9px] uppercase tracking-widest text-black/60 font-bold">Estado</span>
                                    <Switch 
                                        checked={config.popup_active}
                                        onCheckedChange={(val) => setConfig({...config, popup_active: val})}
                                    />
                                </div>
                            </div>

                            <div className="space-y-4">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <label htmlFor="cfg-titulo-del-anuncio" className="text-[10px] uppercase tracking-[0.2em] text-black/60 font-bold">Título del Anuncio</label>
                                        <Input id="cfg-titulo-del-anuncio" 
                                            value={config.popup_title}
                                            onChange={(e) => setConfig({...config, popup_title: e.target.value})}
                                            placeholder="¡Envío Gratis por Hoy!"
                                            className="admin-input"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label htmlFor="cfg-link-de-boton" className="text-[10px] uppercase tracking-[0.2em] text-black/60 font-bold">Link de Botón</label>
                                        <Input id="cfg-link-de-boton" 
                                            value={config.popup_link}
                                            onChange={(e) => setConfig({...config, popup_link: e.target.value})}
                                            placeholder="/tienda"
                                            className="admin-input"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label htmlFor="cfg-mensaje-contenido" className="text-[10px] uppercase tracking-[0.2em] text-black/60 font-bold">Mensaje / Contenido</label>
                                    <Input id="cfg-mensaje-contenido" 
                                        value={config.popup_content}
                                        onChange={(e) => setConfig({...config, popup_content: e.target.value})}
                                        placeholder="Válido en compras mayores a S/100"
                                        className="admin-input"
                                    />
                                </div>

                                <div className="space-y-2">
                                    <label htmlFor="cfg-url-de-imagen-del-pop-up" className="text-[10px] uppercase tracking-[0.2em] text-black/60 font-bold">URL de Imagen del Pop-up</label>
                                    <Input id="cfg-url-de-imagen-del-pop-up" 
                                        value={config.popup_image_url}
                                        onChange={(e) => setConfig({...config, popup_image_url: e.target.value})}
                                        placeholder="https://..."
                                        className="admin-input"
                                    />
                                </div>
                            </div>
                        </section>
                    </div>
                </TabsContent>

                {/* TAB 4: TEXTOS LEGALES */}
                <TabsContent value="legal" className="space-y-8 mt-0 focus:outline-none">
                    <section className="admin-glass rounded-none p-8 space-y-8">
                        <div className="flex items-center gap-3 border-b border-black/5 pb-4">
                            <div className="h-10 w-10 bg-black flex items-center justify-center text-white">
                                <FileText className="h-5 w-5" strokeWidth={1.5} />
                            </div>
                            <div>
                                <h2 className="text-sm font-bold uppercase tracking-wider text-black">Políticas y Términos Legales</h2>
                                <p className="text-[10px] text-black/60 uppercase tracking-widest mt-0.5">Control de textos legales y políticas públicas de la tienda</p>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 gap-8">
                            <div className="space-y-2">
                                <label htmlFor="cfg-politicas-de-envio" className="text-[10px] uppercase tracking-[0.2em] text-black/60 font-bold">Políticas de Envío</label>
                                <Textarea id="cfg-politicas-de-envio" 
                                    value={config.shipping_policy}
                                    onChange={(e) => setConfig({...config, shipping_policy: e.target.value})}
                                    placeholder="Describe los tiempos de entrega, costos de envío por provincia y empresas courier..."
                                    className="admin-input min-h-[160px] font-mono text-xs leading-relaxed"
                                />
                                <p className="text-[9px] text-black/60 italic">Se muestra en la ficha de cada producto («Envíos») y en Términos y Condiciones. Vacío: se usa el texto actual.</p>
                            </div>

                            <div className="space-y-2">
                                <label htmlFor="cfg-politicas-de-reembolso-y-devoluc" className="text-[10px] uppercase tracking-[0.2em] text-black/60 font-bold">Políticas de Reembolso y Devolución</label>
                                <Textarea id="cfg-politicas-de-reembolso-y-devoluc" 
                                    value={config.return_policy}
                                    onChange={(e) => setConfig({...config, return_policy: e.target.value})}
                                    placeholder="Describe las condiciones para cambios de piezas, plazos (ej. 7 días) y exclusión de aretes por higiene..."
                                    className="admin-input min-h-[160px] font-mono text-xs leading-relaxed"
                                />
                                <p className="text-[9px] text-black/60 italic">Se muestra en la ficha de cada producto («Cambios y devoluciones») y en Términos y Condiciones. Vacío: se usa el texto actual.</p>
                            </div>

                            <div className="space-y-2">
                                <label htmlFor="cfg-terminos-y-condiciones-generales" className="text-[10px] uppercase tracking-[0.2em] text-black/60 font-bold">Términos y Condiciones Generales</label>
                                <Textarea id="cfg-terminos-y-condiciones-generales" 
                                    value={config.terms_conditions}
                                    onChange={(e) => setConfig({...config, terms_conditions: e.target.value})}
                                    placeholder="Cláusulas de propiedad intelectual, precios e IGV, limitaciones de responsabilidad y ley aplicable en Perú..."
                                    className="admin-input min-h-[220px] font-mono text-xs leading-relaxed"
                                />
                                <p className="text-[9px] text-black/60 italic">Reemplaza las condiciones generales de /terminos (envíos y cambios se añaden debajo). Una línea en blanco separa párrafos; empieza una línea con «-» para una lista y con «## » para un subtítulo. Vacío: se usa el texto actual.</p>
                            </div>
                        </div>
                    </section>
                </TabsContent>

                {/* TAB: ENVÍOS Y PAGOS */}
                <TabsContent value="commerce" className="space-y-8 mt-0 focus:outline-none">
                    <section className="admin-glass rounded-none p-8 space-y-6">
                        <div className="flex items-center gap-3 border-b border-black/5 pb-4">
                            <div className="h-10 w-10 bg-black flex items-center justify-center text-white">
                                <Truck className="h-5 w-5" strokeWidth={1.5} />
                            </div>
                            <div>
                                <h2 className="text-sm font-bold uppercase tracking-wider text-black">Envíos</h2>
                                <p className="text-[10px] text-black/60 uppercase tracking-widest mt-0.5">Se aplican en el checkout, el carrito, el header y la validación del pedido</p>
                            </div>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label htmlFor="cfg-free-shipping" className="text-[10px] uppercase tracking-[0.2em] text-black/60 font-bold">Envío gratis desde (S/)</label>
                                <Input
                                    id="cfg-free-shipping"
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    value={config.free_shipping_threshold}
                                    onChange={(e) => setConfig({ ...config, free_shipping_threshold: e.target.value })}
                                    className="admin-input"
                                />
                                <p className="text-[9px] text-black/60 italic">Usa 0 para que todos los envíos sean gratis.</p>
                            </div>
                            <div className="space-y-2">
                                <label htmlFor="cfg-shipping-cost" className="text-[10px] uppercase tracking-[0.2em] text-black/60 font-bold">Costo de envío (S/)</label>
                                <Input
                                    id="cfg-shipping-cost"
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    value={config.shipping_cost}
                                    onChange={(e) => setConfig({ ...config, shipping_cost: e.target.value })}
                                    className="admin-input"
                                />
                                <p className="text-[9px] text-black/60 italic">Se cobra cuando el pedido no llega al monto de envío gratis.</p>
                            </div>
                        </div>
                    </section>

                    <section className="admin-glass rounded-none p-8 space-y-6">
                        <div className="flex items-center justify-between gap-4 border-b border-black/5 pb-4">
                            <div>
                                <h2 className="text-sm font-bold uppercase tracking-wider text-black">Empaque de regalo</h2>
                                <p className="text-[10px] text-black/60 mt-0.5">El cliente lo elige en el checkout y puede escribir un mensaje para la tarjeta (máx. 200 caracteres)</p>
                            </div>
                            <Switch
                                id="cfg-gift-wrap"
                                checked={config.gift_wrap_enabled}
                                onCheckedChange={(checked) => setConfig({ ...config, gift_wrap_enabled: checked })}
                                aria-label="Ofrecer empaque de regalo"
                            />
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label htmlFor="cfg-gift-price" className="text-[10px] uppercase tracking-[0.2em] text-black/60 font-bold">Precio del empaque (S/)</label>
                                <Input
                                    id="cfg-gift-price"
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    value={config.gift_wrap_price}
                                    onChange={(e) => setConfig({ ...config, gift_wrap_price: e.target.value })}
                                    disabled={!config.gift_wrap_enabled}
                                    className="admin-input"
                                />
                                <p className="text-[9px] text-black/60 italic">Usa 0 para ofrecerlo sin costo. Se suma al total del pedido.</p>
                            </div>
                        </div>
                    </section>

                    <section className="admin-glass rounded-none p-8 space-y-6">
                        <div className="border-b border-black/5 pb-4">
                            <h2 className="text-sm font-bold uppercase tracking-wider text-black">Datos de pago</h2>
                            <p className="text-[10px] text-black/60 uppercase tracking-widest mt-0.5">El cliente los ve en el checkout al elegir Yape/Plin o Transferencia</p>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label htmlFor="cfg-yape-number" className="text-[10px] uppercase tracking-[0.2em] text-black/60 font-bold">Número de Yape / Plin</label>
                                <Input
                                    id="cfg-yape-number"
                                    value={config.yape_number}
                                    onChange={(e) => setConfig({ ...config, yape_number: e.target.value })}
                                    placeholder="Ej: 987 654 321"
                                    className="admin-input"
                                />
                            </div>
                            <div className="space-y-2">
                                <label htmlFor="cfg-yape-holder" className="text-[10px] uppercase tracking-[0.2em] text-black/60 font-bold">Titular de Yape / Plin</label>
                                <Input
                                    id="cfg-yape-holder"
                                    value={config.yape_holder}
                                    onChange={(e) => setConfig({ ...config, yape_holder: e.target.value })}
                                    placeholder="Nombre que verá el cliente al pagar"
                                    className="admin-input"
                                />
                            </div>
                            <div className="space-y-2 md:col-span-2">
                                <label htmlFor="cfg-bank" className="text-[10px] uppercase tracking-[0.2em] text-black/60 font-bold">Cuentas para transferencia</label>
                                <Textarea
                                    id="cfg-bank"
                                    value={config.bank_transfer_details}
                                    onChange={(e) => setConfig({ ...config, bank_transfer_details: e.target.value })}
                                    placeholder={"BCP Soles: 000-0000000-0-00\nCCI: 000-000-000000000000-00\nTitular: ..."}
                                    className="admin-input min-h-[120px] font-mono text-xs leading-relaxed"
                                />
                                <p className="text-[9px] text-black/60 italic">Una cuenta por línea. Si lo dejas vacío, el checkout indicará que enviarás los datos por WhatsApp.</p>
                            </div>
                        </div>
                    </section>
                </TabsContent>
            </Tabs>
        </div>
    )
}
