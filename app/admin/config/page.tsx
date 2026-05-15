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
        announcement_messages: []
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
                    const cleanConfig = { ...data.config }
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
                <Loader2 className="h-8 w-8 text-amber-500 animate-spin" />
            </div>
        )
    }

    return (
        <div className="space-y-10 pb-20">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="space-y-1">
                    <h1 className="text-3xl font-serif font-light tracking-tight text-white uppercase">Configuración <span className="text-amber-500 italic">Global</span></h1>
                    <p className="text-white/70 text-sm font-light tracking-wide">Gestiona la identidad y canales de comunicación de Nezus.</p>
                </div>
                <Button 
                    onClick={handleSave} 
                    disabled={saving}
                    className="admin-btn-primary min-w-[160px] gap-2"
                >
                    {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                    Guardar Cambios
                </Button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Columna 1: Identidad y SEO */}
                <div className="space-y-8">
                    <section className="admin-glass rounded-2xl p-8 border border-white/5 space-y-6">
                        <div className="flex items-center gap-3 mb-2">
                            <div className="h-10 w-10 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-500">
                                <Globe className="h-5 w-5" />
                            </div>
                            <h2 className="text-lg font-medium text-white">Canales de Contacto</h2>
                        </div>

                        <div className="space-y-4">
                            <div className="space-y-2">
                                <label className="text-[10px] uppercase tracking-[0.2em] text-white/50 font-medium">WhatsApp Business</label>
                                <div className="relative">
                                    <MessageCircle className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white/40" />
                                    <Input 
                                        value={config.whatsapp_number}
                                        onChange={(e) => setConfig({...config, whatsapp_number: e.target.value})}
                                        placeholder="Ej: +51935128673"
                                        className="admin-input pl-10"
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-[10px] uppercase tracking-[0.2em] text-white/50 font-medium">Email de Soporte</label>
                                <div className="relative">
                                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white/40" />
                                    <Input 
                                        value={config.contact_email}
                                        onChange={(e) => setConfig({...config, contact_email: e.target.value})}
                                        placeholder="soporte@nezus.com"
                                        className="admin-input pl-10"
                                    />
                                </div>
                            </div>
                        </div>
                    </section>

                    <section className="admin-glass rounded-2xl p-8 border border-white/5 space-y-6">
                        <div className="flex items-center gap-3 mb-2">
                            <div className="h-10 w-10 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-500">
                                <Settings className="h-5 w-5" />
                            </div>
                            <h2 className="text-lg font-medium text-white">SEO Suite (Google)</h2>
                        </div>

                        <div className="space-y-4">
                            <div className="space-y-2">
                                <label className="text-[10px] uppercase tracking-[0.2em] text-white/50 font-medium">Meta Título (SEO)</label>
                                <Input 
                                    value={config.meta_title}
                                    onChange={(e) => setConfig({...config, meta_title: e.target.value})}
                                    placeholder="Nezus | Bisutería Fina y Accesorios"
                                    className="admin-input"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] uppercase tracking-[0.2em] text-white/50 font-medium">Meta Descripción</label>
                                <Textarea 
                                    value={config.meta_description}
                                    onChange={(e) => setConfig({...config, meta_description: e.target.value})}
                                    placeholder="Describe tu tienda para buscadores..."
                                    className="admin-input min-h-[100px]"
                                />
                            </div>
                        </div>
                    </section>

                    <section className="admin-glass rounded-2xl p-8 border border-white/5 space-y-6">
                        <div className="flex items-center gap-3 mb-2">
                            <div className="h-10 w-10 rounded-xl bg-pink-500/10 flex items-center justify-center text-pink-500">
                                <Globe className="h-5 w-5" />
                            </div>
                            <h2 className="text-lg font-medium text-white">Anuncios de Barra Superior</h2>
                        </div>

                        <div className="space-y-4">
                            <div className="space-y-2">
                                <label className="text-[10px] uppercase tracking-[0.2em] text-white/50 font-medium">Mensajes (Uno por línea)</label>
                                <Textarea 
                                    value={config.announcement_messages?.join('\n')}
                                    onChange={(e) => setConfig({...config, announcement_messages: e.target.value.split('\n')})}
                                    placeholder="Envíos gratis a todo el Perú&#10;Pago Seguro vía WhatsApp&#10;Nueva Colección Estelar"
                                    className="admin-input min-h-[150px]"
                                />
                                <p className="text-[10px] text-[#555555] italic">Cada línea aparecerá como un mensaje rotativo en la parte superior de la tienda.</p>
                            </div>
                        </div>
                    </section>
                </div>

                {/* Columna 2: Marketing y Redes */}
                <div className="space-y-8">
                    <section className="admin-glass rounded-2xl p-8 border border-white/5 space-y-6">
                        <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-3">
                                <div className="h-10 w-10 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-500">
                                    <Settings className="h-5 w-5" />
                                </div>
                                <h2 className="text-lg font-medium text-white">Anuncio Pop-up</h2>
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="text-[10px] uppercase tracking-widest text-white/50 font-medium">Estado</span>
                                <Switch 
                                    checked={config.popup_active}
                                    onCheckedChange={(val) => setConfig({...config, popup_active: val})}
                                />
                            </div>
                        </div>

                        <div className="space-y-4">
                            <div className="space-y-2">
                                <label className="text-[10px] uppercase tracking-[0.2em] text-white/50 font-medium">Título del Anuncio</label>
                                <Input 
                                    value={config.popup_title}
                                    onChange={(e) => setConfig({...config, popup_title: e.target.value})}
                                    placeholder="¡Envío Gratis por Hoy!"
                                    className="admin-input"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] uppercase tracking-[0.2em] text-white/50 font-medium">Mensaje / Contenido</label>
                                <Input 
                                    value={config.popup_content}
                                    onChange={(e) => setConfig({...config, popup_content: e.target.value})}
                                    placeholder="Válido en compras mayores a S/100"
                                    className="admin-input"
                                />
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="text-[10px] uppercase tracking-[0.2em] text-white/50 font-medium">URL Imagen Pop-up</label>
                                    <Input 
                                        value={config.popup_image_url}
                                        onChange={(e) => setConfig({...config, popup_image_url: e.target.value})}
                                        placeholder="https://..."
                                        className="admin-input"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] uppercase tracking-[0.2em] text-white/50 font-medium">Link de Botón</label>
                                    <Input 
                                        value={config.popup_link}
                                        onChange={(e) => setConfig({...config, popup_link: e.target.value})}
                                        placeholder="/tienda"
                                        className="admin-input"
                                    />
                                </div>
                            </div>
                        </div>
                    </section>

                    <section className="admin-glass rounded-2xl p-8 border border-white/5 space-y-6">
                        <div className="flex items-center gap-3 mb-2">
                            <div className="h-10 w-10 rounded-xl bg-purple-500/10 flex items-center justify-center text-purple-500">
                                <Instagram className="h-5 w-5" />
                            </div>
                            <h2 className="text-lg font-medium text-white">Redes Sociales</h2>
                        </div>

                        <div className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="text-[10px] uppercase tracking-[0.2em] text-white/50 font-medium">Instagram URL</label>
                                    <Input 
                                        value={config.instagram_url}
                                        onChange={(e) => setConfig({...config, instagram_url: e.target.value})}
                                        className="admin-input"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] uppercase tracking-[0.2em] text-white/50 font-medium">TikTok URL</label>
                                    <Input 
                                        value={config.tiktok_url}
                                        onChange={(e) => setConfig({...config, tiktok_url: e.target.value})}
                                        className="admin-input"
                                    />
                                </div>
                            </div>
                        </div>
                    </section>
                </div>
            </div>
        </div>
    )
}
