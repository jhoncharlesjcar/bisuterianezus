"use client"

import { useState, useEffect } from "react"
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
    Music2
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
    meta_title: string
    meta_description: string
    popup_active: boolean
    popup_title: string
    popup_content: string
    popup_image_url: string
    popup_link: string
    announcement_messages: string[]
    logo_url: string
    favicon_url: string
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
        meta_title: "",
        meta_description: "",
        popup_active: false,
        popup_title: "",
        popup_content: "",
        popup_image_url: "",
        popup_link: "",
        announcement_messages: [],
        logo_url: "",
        favicon_url: ""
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
                        meta_title: "",
                        meta_description: "",
                        popup_active: false,
                        popup_title: "",
                        popup_content: "",
                        popup_image_url: "",
                        popup_link: "",
                        announcement_messages: [],
                        logo_url: "",
                        favicon_url: "",
                        ...data.config 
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
                toast.success("Configuración actualizada correctamente")
            } else {
                toast.error("Error al guardar la configuración")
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
                    <p className="text-black/60 text-xs font-bold uppercase tracking-[0.2em] mt-1">Gestiona el branding, canales, textos legales y anuncios de la tienda.</p>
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

            <Tabs defaultValue="identity" className="w-full">
                <TabsList className="grid w-full grid-cols-2 lg:grid-cols-4 bg-black/5 p-1 rounded-none mb-10 h-auto gap-1">
                    <TabsTrigger value="identity" className="uppercase text-[9px] tracking-[0.15em] font-bold rounded-none py-3.5 data-[state=active]:bg-black data-[state=active]:text-white transition-all">Identidad y SEO</TabsTrigger>
                    <TabsTrigger value="contact" className="uppercase text-[9px] tracking-[0.15em] font-bold rounded-none py-3.5 data-[state=active]:bg-black data-[state=active]:text-white transition-all">Canales y Redes</TabsTrigger>
                    <TabsTrigger value="marketing" className="uppercase text-[9px] tracking-[0.15em] font-bold rounded-none py-3.5 data-[state=active]:bg-black data-[state=active]:text-white transition-all">Marketing y Banners</TabsTrigger>
                    <TabsTrigger value="legal" className="uppercase text-[9px] tracking-[0.15em] font-bold rounded-none py-3.5 data-[state=active]:bg-black data-[state=active]:text-white transition-all">Textos Legales</TabsTrigger>
                </TabsList>

                {/* TAB 1: IDENTIDAD Y SEO */}
                <TabsContent value="identity" className="space-y-8 mt-0 focus:outline-none">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                        {/* Identidad Visual */}
                        <section className="admin-glass rounded-none p-8 space-y-6">
                            <div className="flex items-center gap-3 border-b border-black/5 pb-4">
                                <div className="h-10 w-10 bg-black flex items-center justify-center text-white">
                                    <Settings className="h-5 w-5" strokeWidth={1.5} />
                                </div>
                                <div>
                                    <h2 className="text-sm font-bold uppercase tracking-wider text-black">Identidad de Marca</h2>
                                    <p className="text-[10px] text-black/40 uppercase tracking-widest mt-0.5">Control de logo y favicon en la tienda</p>
                                </div>
                            </div>

                            <div className="space-y-6">
                                <div className="space-y-2">
                                    <label className="text-[10px] uppercase tracking-[0.2em] text-black/50 font-bold">URL de Logo (Header/Footer)</label>
                                    <Input 
                                        value={config.logo_url}
                                        onChange={(e) => setConfig({...config, logo_url: e.target.value})}
                                        placeholder="Ej: /images/logo.png o URL externa"
                                        className="admin-input"
                                    />
                                    {config.logo_url ? (
                                        <div className="mt-4 p-4 border border-black/5 bg-black/[0.02] flex flex-col items-center justify-center gap-2">
                                            <span className="text-[8px] uppercase tracking-wider text-black/40 font-bold">Vista Previa del Logo</span>
                                            <div className="relative h-16 w-full max-w-[200px] flex items-center justify-center bg-black/5 p-2 border border-black/5">
                                                <img 
                                                    src={config.logo_url} 
                                                    alt="Logo Nezus" 
                                                    className="max-h-full max-w-full object-contain"
                                                    onError={(e) => { e.currentTarget.style.opacity = '0.3' }}
                                                />
                                            </div>
                                        </div>
                                    ) : (
                                        <p className="text-[10px] text-black/40 italic">Usa texto serif predeterminado si se deja en blanco.</p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <label className="text-[10px] uppercase tracking-[0.2em] text-black/50 font-bold">URL de Favicon (.ico / .png)</label>
                                    <Input 
                                        value={config.favicon_url}
                                        onChange={(e) => setConfig({...config, favicon_url: e.target.value})}
                                        placeholder="Ej: /favicon.ico"
                                        className="admin-input"
                                    />
                                    {config.favicon_url && (
                                        <div className="mt-4 p-4 border border-black/5 bg-black/[0.02] flex flex-col items-center justify-center gap-2">
                                            <span className="text-[8px] uppercase tracking-wider text-black/40 font-bold">Vista Previa del Favicon</span>
                                            <div className="h-10 w-10 bg-white border border-black/5 flex items-center justify-center p-1">
                                                <img 
                                                    src={config.favicon_url} 
                                                    alt="Favicon" 
                                                    className="h-full w-full object-contain" 
                                                    onError={(e) => { e.currentTarget.style.opacity = '0.3' }}
                                                />
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </section>

                        {/* SEO Suite */}
                        <section className="admin-glass rounded-none p-8 space-y-6">
                            <div className="flex items-center gap-3 border-b border-black/5 pb-4">
                                <div className="h-10 w-10 bg-black flex items-center justify-center text-white">
                                    <Globe className="h-5 w-5" strokeWidth={1.5} />
                                </div>
                                <div>
                                    <h2 className="text-sm font-bold uppercase tracking-wider text-black">SEO Suite (Google)</h2>
                                    <p className="text-[10px] text-black/40 uppercase tracking-widest mt-0.5">Indexación y posicionamiento orgánico</p>
                                </div>
                            </div>

                            <div className="space-y-6">
                                <div className="space-y-2">
                                    <label className="text-[10px] uppercase tracking-[0.2em] text-black/50 font-bold">Meta Título Global</label>
                                    <Input 
                                        value={config.meta_title}
                                        onChange={(e) => setConfig({...config, meta_title: e.target.value})}
                                        placeholder="Nezus | Bisutería Fina y Accesorios Artesanales"
                                        className="admin-input"
                                    />
                                    <p className="text-[9px] text-black/40 italic">Aparece en la pestaña del navegador y resultados de búsqueda (máx. 60 caracteres).</p>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-[10px] uppercase tracking-[0.2em] text-black/50 font-bold">Meta Descripción Global</label>
                                    <Textarea 
                                        value={config.meta_description}
                                        onChange={(e) => setConfig({...config, meta_description: e.target.value})}
                                        placeholder="Colección exclusiva de aretes, collares y pulseras elaboradas a mano con materiales finos en Lima, Perú."
                                        className="admin-input min-h-[120px]"
                                    />
                                    <p className="text-[9px] text-black/40 italic">Resumen en buscadores (óptimo 150-160 caracteres).</p>
                                </div>
                            </div>
                        </section>
                    </div>
                </TabsContent>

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
                                    <p className="text-[10px] text-black/40 uppercase tracking-widest mt-0.5">WhatsApp y datos de comunicación directa</p>
                                </div>
                            </div>

                            <div className="space-y-6">
                                <div className="space-y-2">
                                    <label className="text-[10px] uppercase tracking-[0.2em] text-black/50 font-bold">WhatsApp Business</label>
                                    <div className="relative">
                                        <MessageCircle className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-black/40" />
                                        <Input 
                                            value={config.whatsapp_number}
                                            onChange={(e) => setConfig({...config, whatsapp_number: e.target.value})}
                                            placeholder="Ej: +51935128673"
                                            className="admin-input pl-10"
                                        />
                                    </div>
                                    <p className="text-[9px] text-black/40 italic">Incluye el código de país. Utilizado para el checkout directo y botón flotante.</p>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-[10px] uppercase tracking-[0.2em] text-black/50 font-bold">Email de Soporte</label>
                                    <div className="relative">
                                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-black/40" />
                                        <Input 
                                            value={config.contact_email}
                                            onChange={(e) => setConfig({...config, contact_email: e.target.value})}
                                            placeholder="soporte@nezus.com"
                                            className="admin-input pl-10"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-[10px] uppercase tracking-[0.2em] text-black/50 font-bold">Dirección Física</label>
                                    <div className="relative">
                                        <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-black/40" />
                                        <Input 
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
                                    <p className="text-[10px] text-black/40 uppercase tracking-widest mt-0.5">Branding social y links de footer</p>
                                </div>
                            </div>

                            <div className="space-y-6">
                                <div className="space-y-2">
                                    <label className="text-[10px] uppercase tracking-[0.2em] text-black/50 font-bold">Instagram URL</label>
                                    <div className="relative">
                                        <Instagram className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-black/40" />
                                        <Input 
                                            value={config.instagram_url}
                                            onChange={(e) => setConfig({...config, instagram_url: e.target.value})}
                                            placeholder="https://instagram.com/tu_cuenta"
                                            className="admin-input pl-10"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-[10px] uppercase tracking-[0.2em] text-black/50 font-bold">Facebook URL</label>
                                    <div className="relative">
                                        <Facebook className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-black/40" />
                                        <Input 
                                            value={config.facebook_url}
                                            onChange={(e) => setConfig({...config, facebook_url: e.target.value})}
                                            placeholder="https://facebook.com/tu_pagina"
                                            className="admin-input pl-10"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-[10px] uppercase tracking-[0.2em] text-black/50 font-bold">TikTok URL</label>
                                    <div className="relative">
                                        <Music2 className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-black/40" />
                                        <Input 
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
                                    <p className="text-[10px] text-black/40 uppercase tracking-widest mt-0.5">Mensajes estacionales e incentivos</p>
                                </div>
                            </div>

                            <div className="space-y-4">
                                <div className="space-y-2">
                                    <label className="text-[10px] uppercase tracking-[0.2em] text-black/50 font-bold">Mensajes (Uno por línea)</label>
                                    <Textarea 
                                        value={config.announcement_messages?.join('\n')}
                                        onChange={(e) => setConfig({...config, announcement_messages: e.target.value.split('\n')})}
                                        placeholder="Envíos gratis a todo el Perú&#10;Pago Seguro vía WhatsApp&#10;Nueva Colección Estelar"
                                        className="admin-input min-h-[160px]"
                                    />
                                    <p className="text-[9px] text-black/40 italic">Cada línea aparecerá como un anuncio rotativo animado en la barra superior de la tienda.</p>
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
                                        <p className="text-[10px] text-black/40 uppercase tracking-widest mt-0.5">Ventana emergente promocional de entrada</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <span className="text-[9px] uppercase tracking-widest text-black/50 font-bold">Estado</span>
                                    <Switch 
                                        checked={config.popup_active}
                                        onCheckedChange={(val) => setConfig({...config, popup_active: val})}
                                    />
                                </div>
                            </div>

                            <div className="space-y-4">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <label className="text-[10px] uppercase tracking-[0.2em] text-black/50 font-bold">Título del Anuncio</label>
                                        <Input 
                                            value={config.popup_title}
                                            onChange={(e) => setConfig({...config, popup_title: e.target.value})}
                                            placeholder="¡Envío Gratis por Hoy!"
                                            className="admin-input"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[10px] uppercase tracking-[0.2em] text-black/50 font-bold">Link de Botón</label>
                                        <Input 
                                            value={config.popup_link}
                                            onChange={(e) => setConfig({...config, popup_link: e.target.value})}
                                            placeholder="/tienda"
                                            className="admin-input"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-[10px] uppercase tracking-[0.2em] text-black/50 font-bold">Mensaje / Contenido</label>
                                    <Input 
                                        value={config.popup_content}
                                        onChange={(e) => setConfig({...config, popup_content: e.target.value})}
                                        placeholder="Válido en compras mayores a S/100"
                                        className="admin-input"
                                    />
                                </div>

                                <div className="space-y-2">
                                    <label className="text-[10px] uppercase tracking-[0.2em] text-black/50 font-bold">URL de Imagen del Pop-up</label>
                                    <Input 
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
                                <p className="text-[10px] text-black/40 uppercase tracking-widest mt-0.5">Control de textos legales y políticas públicas de la tienda</p>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 gap-8">
                            <div className="space-y-2">
                                <label className="text-[10px] uppercase tracking-[0.2em] text-black/50 font-bold">Políticas de Envío</label>
                                <Textarea 
                                    value={config.shipping_policy}
                                    onChange={(e) => setConfig({...config, shipping_policy: e.target.value})}
                                    placeholder="Describe los tiempos de entrega, costos de envío por provincia y empresas courier..."
                                    className="admin-input min-h-[160px] font-mono text-xs leading-relaxed"
                                />
                                <p className="text-[9px] text-black/40 italic">Aparecerá en la página de políticas de envíos en la tienda.</p>
                            </div>

                            <div className="space-y-2">
                                <label className="text-[10px] uppercase tracking-[0.2em] text-black/50 font-bold">Políticas de Reembolso y Devolución</label>
                                <Textarea 
                                    value={config.return_policy}
                                    onChange={(e) => setConfig({...config, return_policy: e.target.value})}
                                    placeholder="Describe las condiciones para cambios de piezas, plazos (ej. 7 días) y exclusión de aretes por higiene..."
                                    className="admin-input min-h-[160px] font-mono text-xs leading-relaxed"
                                />
                                <p className="text-[9px] text-black/40 italic">Aparecerá en la página de políticas de devoluciones.</p>
                            </div>

                            <div className="space-y-2">
                                <label className="text-[10px] uppercase tracking-[0.2em] text-black/50 font-bold">Términos y Condiciones Generales</label>
                                <Textarea 
                                    value={config.terms_conditions}
                                    onChange={(e) => setConfig({...config, terms_conditions: e.target.value})}
                                    placeholder="Cláusulas de propiedad intelectual, precios e IGV, limitaciones de responsabilidad y ley aplicable en Perú..."
                                    className="admin-input min-h-[220px] font-mono text-xs leading-relaxed"
                                />
                                <p className="text-[9px] text-black/40 italic">Aparecerá en la sección de Términos y Condiciones (/terminos).</p>
                            </div>
                        </div>
                    </section>
                </TabsContent>
            </Tabs>
        </div>
    )
}
