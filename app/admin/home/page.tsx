"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Plus, Trash2, Layout, Save, Eye, MoveVertical, Image as ImageIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useToast } from "@/hooks/use-toast"
import { AdminHeader } from "@/components/admin/admin-header"

interface Banner {
  id: string
  image_url: string
  title: string
  subtitle: string
  button_text: string
  button_link: string
  display_order: number
}

export default function HomeCMSPage() {
  const [banners, setBanners] = useState<Banner[]>([])
  const [loading, setLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const { toast } = useToast()

  useEffect(() => {
    fetchBanners()
  }, [])

  const fetchBanners = async () => {
    try {
      const res = await fetch("/api/admin/banners")
      const data = await res.json()
      if (data.banners) setBanners(data.banners)
    } catch (error) {
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  const handleAddBanner = () => {
    const newBanner: Banner = {
      id: `temp-${Date.now()}`,
      image_url: "",
      title: "Nuevo Título",
      subtitle: "Eslógan de la colección",
      button_text: "Ver Colección",
      button_link: "/tienda",
      display_order: banners.length
    }
    setBanners([...banners, newBanner])
  }

  const handleDeleteBanner = async (id: string) => {
    if (id.startsWith("temp-")) {
      setBanners(banners.filter(b => b.id !== id))
      return
    }

    try {
      const res = await fetch(`/api/admin/banners?id=${id}`, { method: "DELETE" })
      if (res.ok) {
        setBanners(banners.filter(b => b.id !== id))
        toast({ title: "Banner eliminado" })
      }
    } catch (error) {
      toast({ title: "Error al eliminar", variant: "destructive" })
    }
  }

  const handleSaveAll = async () => {
    setIsSaving(true)
    try {
      // En una implementación real, aquí se procesarían los cambios en lote o uno a uno
      // Por ahora simularemos el guardado de los nuevos
      for (const banner of banners) {
        if (banner.id.startsWith("temp-")) {
          const { id, ...rest } = banner
          await fetch("/api/admin/banners", {
            method: "POST",
            body: JSON.stringify(rest)
          })
        }
      }
      toast({ title: "Cambios guardados con éxito" })
      fetchBanners()
    } catch (error) {
      toast({ title: "Error al guardar", variant: "destructive" })
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white p-4 md:p-8">
      <AdminHeader 
        title="Home Experience Builder" 
        description="Gestiona el contenido visual de tu página de inicio"
      />

      <div className="max-w-6xl mx-auto space-y-8 mt-8">
        {/* Banner Section */}
        <section className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Layout className="w-6 h-6 text-[#D4AF37]" />
              <h2 className="text-xl font-light tracking-tight uppercase">Hero Slider <span className="text-white/60 italic">(Carrusel)</span></h2>
            </div>
            <Button 
              onClick={handleAddBanner}
              className="bg-[#D4AF37] hover:bg-[#B8962E] text-black font-medium uppercase tracking-widest text-[10px] px-6 h-10 rounded-none transition-all"
            >
              <Plus className="w-4 h-4 mr-2" /> Agregar Banner
            </Button>
          </div>

          <div className="grid gap-6">
            <AnimatePresence>
              {banners.map((banner, index) => (
                <motion.div
                  key={banner.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Card className="bg-[#111] border-[#222] overflow-hidden group">
                    <CardContent className="p-0">
                      <div className="flex flex-col md:flex-row">
                        {/* Preview Image */}
                        <div className="w-full md:w-64 h-48 bg-[#0a0a0a] relative flex items-center justify-center border-r border-[#222]">
                          {banner.image_url ? (
                            <img 
                              src={banner.image_url} 
                              className="w-full h-full object-cover" 
                              alt="Preview" 
                            />
                          ) : (
                            <div className="flex flex-col items-center gap-2 text-white/30">
                              <ImageIcon className="w-8 h-8" />
                              <span className="text-[9px] uppercase tracking-widest font-light">Sin Imagen</span>
                            </div>
                          )}
                          <div className="absolute top-2 left-2 bg-black/80 px-2 py-1 rounded text-[10px] font-medium text-[#D4AF37] tracking-widest">
                            ORDEN #{index + 1}
                          </div>
                        </div>

                        {/* Editor Form */}
                        <div className="flex-1 p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="space-y-4">
                            <div>
                               <Label className="text-[10px] uppercase tracking-widest text-white/50 font-medium">URL de Imagen</Label>
                               <Input 
                                 value={banner.image_url}
                                 onChange={(e) => {
                                   const newBanners = [...banners]
                                   newBanners[index].image_url = e.target.value
                                   setBanners(newBanners)
                                 }}
                                 className="bg-[#0a0a0a] border-[#222] text-sm focus:border-[#D4AF37] font-light"
                                 placeholder="https://..."
                               />
                             </div>
                             <div>
                               <Label className="text-[10px] uppercase tracking-widest text-white/50 font-medium">Título Principal</Label>
                               <Input 
                                 value={banner.title}
                                 onChange={(e) => {
                                   const newBanners = [...banners]
                                   newBanners[index].title = e.target.value
                                   setBanners(newBanners)
                                 }}
                                 className="bg-[#0a0a0a] border-[#222] text-sm focus:border-[#D4AF37] font-light"
                               />
                             </div>
                           </div>
                           
                           <div className="space-y-4">
                             <div>
                               <Label className="text-[10px] uppercase tracking-widest text-white/50 font-medium">Subtítulo / Eslógan</Label>
                               <Input 
                                 value={banner.subtitle}
                                 onChange={(e) => {
                                   const newBanners = [...banners]
                                   newBanners[index].subtitle = e.target.value
                                   setBanners(newBanners)
                                 }}
                                 className="bg-[#0a0a0a] border-[#222] text-sm focus:border-[#D4AF37] font-light"
                               />
                             </div>
                             <div className="grid grid-cols-2 gap-2">
                               <div>
                                 <Label className="text-[10px] uppercase tracking-widest text-white/50 font-medium">Texto Botón</Label>
                                 <Input 
                                   value={banner.button_text}
                                   onChange={(e) => {
                                     const newBanners = [...banners]
                                     newBanners[index].button_text = e.target.value
                                     setBanners(newBanners)
                                   }}
                                   className="bg-[#0a0a0a] border-[#222] text-sm focus:border-[#D4AF37] font-light"
                                 />
                               </div>
                               <div>
                                 <Label className="text-[10px] uppercase tracking-widest text-white/50 font-medium">Link Botón</Label>
                                 <Input 
                                   value={banner.button_link}
                                   onChange={(e) => {
                                     const newBanners = [...banners]
                                     newBanners[index].button_link = e.target.value
                                     setBanners(newBanners)
                                   }}
                                   className="bg-[#0a0a0a] border-[#222] text-sm focus:border-[#D4AF37] font-light"
                                 />
                               </div>
                             </div>
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="bg-[#0a0a0a] p-4 flex md:flex-col justify-center items-center gap-4 border-l border-[#222]">
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="text-white/50 hover:text-white"
                          >
                            <MoveVertical className="w-4 h-4" />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            onClick={() => handleDeleteBanner(banner.id)}
                            className="text-white/50 hover:text-red-500"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          <div className="flex justify-end pt-8">
            <Button 
              disabled={isSaving || banners.length === 0}
              onClick={handleSaveAll}
              className="bg-[#D4AF37] hover:bg-[#B8962E] text-black font-medium px-12 py-6 rounded-none uppercase tracking-widest text-xs transition-all"
            >
              {isSaving ? "Publicando..." : "Publicar Cambios en Home"}
              <Save className="w-4 h-4 ml-2" />
            </Button>
          </div>
        </section>
      </div>
    </div>
  )
}
