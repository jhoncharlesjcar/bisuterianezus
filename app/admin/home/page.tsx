"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Plus, Trash2, Layout, Save, MoveVertical, Image as ImageIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useToast } from "@/hooks/use-toast"
import { AdminHeader } from "@/components/admin/admin-header"
import { cn } from "@/lib/utils"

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

  if (loading) {
    return (
        <div className="flex h-[60vh] items-center justify-center">
            <div className="flex flex-col items-center gap-4">
                <div className="h-10 w-10 border-2 border-black/10 border-t-black rounded-full animate-spin" />
                <p className="text-[10px] uppercase tracking-widest font-bold text-black/40">Cargando constructor...</p>
            </div>
        </div>
    )
  }

  return (
    <div className="space-y-12 admin-animate-in pb-20">
      <AdminHeader 
        title="Home Builder" 
        description="Personaliza la experiencia visual del escaparate principal de Nezus."
      />

      <div className="max-w-6xl space-y-10">
        {/* Banner Section */}
        <section className="space-y-8">
          <div className="flex items-center justify-between border-b border-black/5 pb-6">
            <div className="flex items-center gap-4">
              <div className="h-10 w-10 bg-black flex items-center justify-center text-white">
                <Layout className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-sm font-bold tracking-widest uppercase text-black">Hero Slider <span className="text-black/30 italic lowercase font-normal">(Carrusel Principal)</span></h2>
                <p className="text-[10px] text-black/40 font-bold uppercase tracking-widest mt-1">Imágenes de alto impacto y llamadas a la acción</p>
              </div>
            </div>
            <Button 
              onClick={handleAddBanner}
              className="admin-btn-primary h-12 px-8"
            >
              <Plus className="w-4 h-4 mr-2" /> Agregar Banner
            </Button>
          </div>

          <div className="grid gap-8">
            <AnimatePresence>
              {banners.map((banner, index) => (
                <motion.div
                  key={banner.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Card className="bg-white border-black/5 rounded-none shadow-sm overflow-hidden group hover:border-black/20 transition-all duration-500">
                    <CardContent className="p-0">
                      <div className="flex flex-col lg:flex-row">
                        {/* Preview Image */}
                        <div className="w-full lg:w-72 h-56 bg-black/5 relative flex items-center justify-center border-r border-black/5">
                          {banner.image_url ? (
                            <img 
                              src={banner.image_url} 
                              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" 
                              alt="Preview" 
                            />
                          ) : (
                            <div className="flex flex-col items-center gap-2 text-black/10">
                              <ImageIcon className="w-10 h-10" strokeWidth={1} />
                              <span className="text-[8px] uppercase tracking-[0.3em] font-bold">Sin Imagen</span>
                            </div>
                          )}
                          <div className="absolute top-4 left-4 bg-black text-white px-3 py-1.5 text-[9px] font-bold tracking-widest uppercase">
                            DIAPOSITIVA {index + 1}
                          </div>
                        </div>

                        {/* Editor Form */}
                        <div className="flex-1 p-8 grid grid-cols-1 md:grid-cols-2 gap-8">
                          <div className="space-y-5">
                            <div className="space-y-2">
                               <Label className="text-[10px] uppercase tracking-widest text-black/40 font-bold">URL de Imagen (Fondo)</Label>
                               <Input 
                                 value={banner.image_url}
                                 onChange={(e) => {
                                   const newBanners = [...banners]
                                   newBanners[index].image_url = e.target.value
                                   setBanners(newBanners)
                                 }}
                                 className="admin-input h-12"
                                 placeholder="https://images.unsplash.com/..."
                               />
                             </div>
                             <div className="space-y-2">
                               <Label className="text-[10px] uppercase tracking-widest text-black/40 font-bold">Título de Impacto</Label>
                               <Input 
                                 value={banner.title}
                                 onChange={(e) => {
                                   const newBanners = [...banners]
                                   newBanners[index].title = e.target.value
                                   setBanners(newBanners)
                                 }}
                                 className="admin-input h-12 font-medium"
                               />
                             </div>
                           </div>
                           
                           <div className="space-y-5">
                             <div className="space-y-2">
                               <Label className="text-[10px] uppercase tracking-widest text-black/40 font-bold">Subtítulo Descriptivo</Label>
                               <Input 
                                 value={banner.subtitle}
                                 onChange={(e) => {
                                   const newBanners = [...banners]
                                   newBanners[index].subtitle = e.target.value
                                   setBanners(newBanners)
                                 }}
                                 className="admin-input h-12"
                               />
                             </div>
                             <div className="grid grid-cols-2 gap-4">
                               <div className="space-y-2">
                                 <Label className="text-[10px] uppercase tracking-widest text-black/40 font-bold">Texto CTA</Label>
                                 <Input 
                                   value={banner.button_text}
                                   onChange={(e) => {
                                     const newBanners = [...banners]
                                     newBanners[index].button_text = e.target.value
                                     setBanners(newBanners)
                                   }}
                                   className="admin-input h-12"
                                 />
                               </div>
                               <div className="space-y-2">
                                 <Label className="text-[10px] uppercase tracking-widest text-black/40 font-bold">Enlace</Label>
                                 <Input 
                                   value={banner.button_link}
                                   onChange={(e) => {
                                     const newBanners = [...banners]
                                     newBanners[index].button_link = e.target.value
                                     setBanners(newBanners)
                                   }}
                                   className="admin-input h-12"
                                 />
                               </div>
                             </div>
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="bg-white p-6 flex lg:flex-col justify-center items-center gap-4 border-l border-black/5">
                          <button className="h-10 w-10 flex items-center justify-center text-black/20 hover:text-black transition-colors cursor-move">
                            <MoveVertical className="w-5 h-5" strokeWidth={1.5} />
                          </button>
                          <button 
                            onClick={() => handleDeleteBanner(banner.id)}
                            className="h-10 w-10 flex items-center justify-center text-black/20 hover:text-red-600 hover:bg-red-50 transition-all"
                          >
                            <Trash2 className="w-5 h-5" strokeWidth={1.5} />
                          </button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          <div className="flex justify-end pt-10">
            <Button 
              disabled={isSaving || banners.length === 0}
              onClick={handleSaveAll}
              className="admin-btn-primary min-w-[280px] h-14"
            >
              {isSaving ? "Sincronizando..." : "Publicar Cambios"}
              <Save className="w-4 h-4 ml-3" />
            </Button>
          </div>
        </section>
      </div>
    </div>
  )
}
