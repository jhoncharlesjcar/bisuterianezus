"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { 
  Plus, Trash2, Layout, Save, MoveVertical, 
  Image as ImageIcon, Sparkles, FolderHeart, 
  Tag, Clock, ArrowRight, Loader2, Eye
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Switch } from "@/components/ui/switch"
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

interface Category {
  id: string
  name: string
  slug: string
  image_url?: string
  is_featured?: boolean
}

interface Promotion {
  id: string
  title: string
  subtitle: string
  description: string
  link: string
  image_url: string
  countdown_date?: string
  show_countdown?: boolean
}

export default function HomeCMSPage() {
  const [banners, setBanners] = useState<Banner[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [promotions, setPromotions] = useState<Promotion[]>([])
  
  const [loading, setLoading] = useState(true)
  const [isSavingBanners, setIsSavingBanners] = useState(false)
  const [isSavingCategories, setIsSavingCategories] = useState(false)
  const [isSavingPromotions, setIsSavingPromotions] = useState(false)

  const { toast } = useToast()

  useEffect(() => {
    fetchInitialData()
  }, [])

  const fetchInitialData = async () => {
    setLoading(true)
    try {
      await Promise.all([
        fetchBanners(),
        fetchCategories(),
        fetchPromotions()
      ])
    } catch (error) {
      console.error("Error loading home CMS data:", error)
    } finally {
      setLoading(false)
    }
  }

  const fetchBanners = async () => {
    try {
      const res = await fetch("/api/admin/banners")
      const data = await res.json()
      if (data.banners) setBanners(data.banners)
    } catch (error) {
      console.error("Error fetching banners:", error)
    }
  }

  const fetchCategories = async () => {
    try {
      const res = await fetch("/api/admin/categories")
      const data = await res.json()
      if (data.categories) setCategories(data.categories)
    } catch (error) {
      console.error("Error fetching categories:", error)
    }
  }

  const fetchPromotions = async () => {
    try {
      const res = await fetch("/api/admin/promotions")
      const data = await res.json()
      if (data.promotions) setPromotions(data.promotions)
    } catch (error) {
      console.error("Error fetching promotions:", error)
    }
  }

  // --- Banners Carrusel Logic ---
  const handleAddBanner = () => {
    const newBanner: Banner = {
      id: `temp-${Date.now()}`,
      image_url: "",
      title: "Nuevo Resplandor",
      subtitle: "Colección Exclusiva",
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
        toast({ title: "Diapositiva eliminada con éxito." })
      }
    } catch (error) {
      toast({ title: "Error al eliminar diapositiva", variant: "destructive" })
    }
  }

  const handleSaveBanners = async () => {
    setIsSavingBanners(true)
    try {
      // 1. Guardar o actualizar diapositivas
      for (const banner of banners) {
        if (banner.id.startsWith("temp-")) {
          const { id, ...rest } = banner
          await fetch("/api/admin/banners", {
            method: "POST",
            body: JSON.stringify(rest)
          })
        }
      }
      toast({ title: "Carrusel Hero guardado e implementado." })
      fetchBanners()
    } catch (error) {
      toast({ title: "Error al guardar el carrusel", variant: "destructive" })
    } finally {
      setIsSavingBanners(false)
    }
  }

  // --- Featured Categories Logic ---
  const handleCategoryFeaturedChange = (categoryId: string) => {
    const updated = categories.map(cat => {
      if (cat.id === categoryId) {
        return { ...cat, is_featured: !cat.is_featured }
      }
      return cat
    })
    
    // Contar cuántas están activas
    const activeCount = updated.filter(c => c.is_featured).length
    if (activeCount > 3) {
      toast({ 
        title: "Límite excedido", 
        description: "El layout de la Home está optimizado para exactamente 3 categorías destacadas.", 
        variant: "destructive" 
      })
      return
    }

    setCategories(updated)
  }

  const handleSaveCategories = async () => {
    setIsSavingCategories(true)
    try {
      const featuredIds = categories.filter(c => c.is_featured).map(c => c.id)
      
      const res = await fetch("/api/admin/categories", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ featuredIds })
      })

      if (res.ok) {
        toast({ title: "Categorías Destacadas actualizadas en la Home." })
        fetchCategories()
      } else {
        throw new Error("Falla al guardar categorías")
      }
    } catch (error) {
      toast({ title: "Error al guardar categorías destacadas", variant: "destructive" })
    } finally {
      setIsSavingCategories(false)
    }
  }

  // --- Promotions Logic ---
  const handlePromotionChange = (index: number, field: keyof Promotion, value: any) => {
    const updated = [...promotions]
    updated[index] = {
      ...updated[index],
      [field]: value
    }
    setPromotions(updated)
  }

  const handleSavePromotions = async () => {
    setIsSavingPromotions(true)
    try {
      const res = await fetch("/api/admin/promotions", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ promotions })
      })

      if (res.ok) {
        toast({ title: "Banners Promocionales actualizados con éxito." })
        fetchPromotions()
      } else {
        throw new Error("Falla al guardar promociones")
      }
    } catch (error) {
      toast({ title: "Error al guardar atenciones promocionales", variant: "destructive" })
    } finally {
      setIsSavingPromotions(false)
    }
  }

  const featuredCategoriesCount = categories.filter(c => c.is_featured).length

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center bg-[#FAFAFA]">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-10 w-10 animate-spin text-black/40" strokeWidth={1} />
          <p className="text-[10px] uppercase tracking-widest font-bold text-black/40">Cargando constructor de experiencias...</p>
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

      <Tabs defaultValue="hero" className="max-w-6xl space-y-10">
        <TabsList className="bg-transparent border-b border-black/10 w-full justify-start rounded-none h-auto p-0 flex gap-8">
          <TabsTrigger
            value="hero"
            className="rounded-none border-b-2 border-transparent data-[state=active]:border-black data-[state=active]:bg-transparent data-[state=active]:shadow-none p-0 pb-4 text-xs tracking-widest uppercase font-medium text-black/50 data-[state=active]:text-black transition-all gap-2"
          >
            <Layout className="h-3.5 w-3.5" strokeWidth={1.5} />
            Carrusel Hero
          </TabsTrigger>
          <TabsTrigger
            value="categories"
            className="rounded-none border-b-2 border-transparent data-[state=active]:border-black data-[state=active]:bg-transparent data-[state=active]:shadow-none p-0 pb-4 text-xs tracking-widest uppercase font-medium text-black/50 data-[state=active]:text-black transition-all gap-2"
          >
            <FolderHeart className="h-3.5 w-3.5" strokeWidth={1.5} />
            Categorías Destacadas
            <span className={cn(
              "text-[9px] px-2 py-0.5 font-bold uppercase rounded-none border ml-1",
              featuredCategoriesCount === 3 
                ? "bg-black text-white border-black" 
                : "bg-transparent text-black/40 border-black/10"
            )}>
              {featuredCategoriesCount}/3
            </span>
          </TabsTrigger>
          <TabsTrigger
            value="promotions"
            className="rounded-none border-b-2 border-transparent data-[state=active]:border-black data-[state=active]:bg-transparent data-[state=active]:shadow-none p-0 pb-4 text-xs tracking-widest uppercase font-medium text-black/50 data-[state=active]:text-black transition-all gap-2"
          >
            <Tag className="h-3.5 w-3.5" strokeWidth={1.5} />
            Banners de Temporada
          </TabsTrigger>
        </TabsList>

        {/* ========================================================
            TAB 1: HERO CARRUSEL
            ======================================================== */}
        <TabsContent value="hero" className="space-y-8 outline-none">
          <div className="flex items-center justify-between border-b border-black/5 pb-6">
            <div>
              <h2 className="text-sm font-bold tracking-widest uppercase text-black">Hero Slider <span className="text-black/30 italic lowercase font-normal">(Carrusel Principal)</span></h2>
              <p className="text-[10px] text-black/40 font-bold uppercase tracking-widest mt-1">Imágenes de alto impacto y llamadas a la acción</p>
            </div>
            <Button 
              onClick={handleAddBanner}
              className="admin-btn-primary h-12 px-8"
            >
              <Plus className="w-4 h-4 mr-2" /> Agregar Slider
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
                        <div className="w-full lg:w-72 h-56 bg-black/5 relative flex items-center justify-center border-r border-black/5 shrink-0 overflow-hidden">
                          {banner.image_url ? (
                            banner.image_url.endsWith(".mp4") ? (
                              <video src={banner.image_url} className="w-full h-full object-cover" muted loop autoPlay playsInline />
                            ) : (
                              <img 
                                src={banner.image_url} 
                                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" 
                                alt="Preview" 
                              />
                            )
                          ) : (
                            <div className="flex flex-col items-center gap-2 text-black/10">
                              <ImageIcon className="w-10 h-10" strokeWidth={1} />
                              <span className="text-[8px] uppercase tracking-[0.3em] font-bold">Sin Multimedia</span>
                            </div>
                          )}
                          <div className="absolute top-4 left-4 bg-black text-white px-3 py-1.5 text-[9px] font-bold tracking-widest uppercase">
                            SLIDE {index + 1}
                          </div>
                        </div>

                        {/* Editor Form */}
                        <div className="flex-1 p-8 grid grid-cols-1 md:grid-cols-2 gap-8">
                          <div className="space-y-5">
                            <div className="space-y-2">
                               <Label className="text-[10px] uppercase tracking-widest text-black/40 font-bold">URL de Imagen o Video (.mp4)</Label>
                               <Input 
                                 value={banner.image_url}
                                 onChange={(e) => {
                                   const newBanners = [...banners]
                                   newBanners[index].image_url = e.target.value
                                   setBanners(newBanners)
                                 }}
                                 className="admin-input h-12"
                                 placeholder="https://res.cloudinary.com/..."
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
                               <Label className="text-[10px] uppercase tracking-widest text-black/40 font-bold">Etiqueta Superior (Subtítulo)</Label>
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
                                 <Label className="text-[10px] uppercase tracking-widest text-black/40 font-bold">Texto Botón</Label>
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
                        <div className="bg-white p-6 flex lg:flex-col justify-center items-center gap-4 border-l border-black/5 shrink-0">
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

          <div className="flex justify-end pt-10 border-t border-black/5">
            <Button 
              disabled={isSavingBanners || banners.length === 0}
              onClick={handleSaveBanners}
              className="admin-btn-primary min-w-[280px] h-14"
            >
              {isSavingBanners ? (
                <div className="flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Sincronizando Carrusel...
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  Publicar Carrusel
                  <Save className="w-4 h-4" />
                </div>
              )}
            </Button>
          </div>
        </TabsContent>

        {/* ========================================================
            TAB 2: CATEGORÍAS DESTACADAS
            ======================================================== */}
        <TabsContent value="categories" className="space-y-8 outline-none">
          <div className="border-b border-black/5 pb-6">
            <h2 className="text-sm font-bold tracking-widest uppercase text-black">Selector de Categorías Destacadas</h2>
            <p className="text-[10px] text-black/40 font-bold uppercase tracking-widest mt-1">Define exactamente qué 3 colecciones/categorías premium aparecen en la vitrina de la Home.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {categories.map((category) => (
              <Card 
                key={category.id} 
                className={cn(
                  "bg-white border rounded-none shadow-sm overflow-hidden transition-all duration-300 relative group cursor-pointer",
                  category.is_featured 
                    ? "border-black ring-1 ring-black" 
                    : "border-black/5 hover:border-black/20"
                )}
                onClick={() => handleCategoryFeaturedChange(category.id)}
              >
                <div className="relative aspect-[4/3] bg-black/5">
                  {category.image_url ? (
                    <img 
                      src={category.image_url} 
                      alt={category.name} 
                      className="w-full h-full object-cover transition-transform duration-[1.5s] ease-out group-hover:scale-105"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-black/10">
                      <FolderHeart className="w-12 h-12" strokeWidth={1} />
                    </div>
                  )}
                  <div className="absolute top-4 right-4 z-10 bg-white p-2 border border-black/5 rounded-none shadow-md" onClick={(e) => e.stopPropagation()}>
                    <Switch 
                      checked={!!category.is_featured} 
                      onCheckedChange={() => handleCategoryFeaturedChange(category.id)}
                      className="data-[state=checked]:bg-black"
                    />
                  </div>
                </div>
                <CardHeader className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-base font-serif font-light">{category.name}</CardTitle>
                      <CardDescription className="text-[9px] uppercase tracking-widest font-bold mt-1 text-black/40">slug: {category.slug}</CardDescription>
                    </div>
                    {category.is_featured && (
                      <span className="bg-black text-white text-[8px] font-bold uppercase px-2 py-0.5 tracking-widest">
                        Destacada
                      </span>
                    )}
                  </div>
                </CardHeader>
              </Card>
            ))}
          </div>

          <div className="flex justify-end pt-10 border-t border-black/5">
            <Button 
              disabled={isSavingCategories || featuredCategoriesCount !== 3}
              onClick={handleSaveCategories}
              className="admin-btn-primary min-w-[280px] h-14"
            >
              {isSavingCategories ? (
                <div className="flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Actualizando Vitrina...
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  Actualizar Categorías Destacadas
                  <Save className="w-4 h-4" />
                </div>
              )}
            </Button>
          </div>
        </TabsContent>

        {/* ========================================================
            TAB 3: BANNERS DE TEMPORADA
            ======================================================== */}
        <TabsContent value="promotions" className="space-y-8 outline-none">
          <div className="border-b border-black/5 pb-6">
            <h2 className="text-sm font-bold tracking-widest uppercase text-black">Banners y Visuales de Temporada</h2>
            <p className="text-[10px] text-black/40 font-bold uppercase tracking-widest mt-1">Modifica la información, el arte de Cloudinary y los cronómetros de las 3 tarjetas de la Home.</p>
          </div>

          {promotions.length === 3 && (
            <div className="space-y-12">
              {/* Promotion 1 (MAIN CARD - LEFT SIDE) */}
              <Card className="bg-white border-black/5 rounded-none shadow-sm overflow-hidden">
                <CardHeader className="p-8 border-b border-black/5 bg-[#F9FAFB] flex flex-row items-center justify-between">
                  <div>
                    <CardTitle className="text-base font-serif font-light">Tarjeta Principal (Gran Formato - Izquierda)</CardTitle>
                    <CardDescription className="text-[9px] uppercase tracking-widest text-black/40 font-bold">Layout de mayor impacto. Incluye soporte para cronómetro de cuenta regresiva.</CardDescription>
                  </div>
                  <span className="bg-black text-white text-[8px] font-bold uppercase px-3 py-1 tracking-widest">
                    Banner 1
                  </span>
                </CardHeader>
                <CardContent className="p-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
                  {/* Visual Preview */}
                  <div className="relative aspect-[3/4] lg:aspect-auto lg:h-full bg-black/5 rounded-none overflow-hidden shrink-0 border border-black/5 group">
                    <img 
                      src={promotions[0].image_url} 
                      alt="" 
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-black/40 flex flex-col justify-end p-6 text-white">
                      {promotions[0].show_countdown && (
                        <div className="mb-4 bg-white/10 backdrop-blur-md p-3 border border-white/10 inline-flex items-center gap-2 w-fit">
                          <Clock className="w-3.5 h-3.5" />
                          <span className="text-[9px] font-bold uppercase tracking-widest">Cuenta Regresiva Activa</span>
                        </div>
                      )}
                      <span className="text-[8px] uppercase tracking-[0.2em] text-white/80">{promotions[0].subtitle || "Etiqueta"}</span>
                      <h4 className="font-serif text-2xl font-light mt-1">{promotions[0].title || "Título"}</h4>
                      <p className="text-[10px] text-white/70 line-clamp-2 mt-2 leading-relaxed font-light">{promotions[0].description}</p>
                    </div>
                  </div>

                  {/* Settings Column 1 */}
                  <div className="space-y-5">
                    <div className="space-y-2">
                      <Label className="text-[10px] uppercase tracking-widest text-black/40 font-bold">Título de Temporada</Label>
                      <Input 
                        value={promotions[0].title}
                        onChange={(e) => handlePromotionChange(0, "title", e.target.value)}
                        className="admin-input h-12"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[10px] uppercase tracking-widest text-black/40 font-bold">Subtítulo / Etiqueta</Label>
                      <Input 
                        value={promotions[0].subtitle}
                        onChange={(e) => handlePromotionChange(0, "subtitle", e.target.value)}
                        className="admin-input h-12"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[10px] uppercase tracking-widest text-black/40 font-bold">Descripción Corta</Label>
                      <Input 
                        value={promotions[0].description}
                        onChange={(e) => handlePromotionChange(0, "description", e.target.value)}
                        className="admin-input h-12 text-sm"
                      />
                    </div>
                  </div>

                  {/* Settings Column 2 */}
                  <div className="space-y-5">
                    <div className="space-y-2">
                      <Label className="text-[10px] uppercase tracking-widest text-black/40 font-bold">URL de Imagen (Cloudinary)</Label>
                      <Input 
                        value={promotions[0].image_url}
                        onChange={(e) => handlePromotionChange(0, "image_url", e.target.value)}
                        className="admin-input h-12"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[10px] uppercase tracking-widest text-black/40 font-bold">Enlace CTA</Label>
                      <Input 
                        value={promotions[0].link}
                        onChange={(e) => handlePromotionChange(0, "link", e.target.value)}
                        className="admin-input h-12"
                      />
                    </div>

                    <div className="pt-4 border-t border-black/5 space-y-4">
                      <div className="flex items-center justify-between">
                        <Label className="text-[10px] uppercase tracking-widest text-black/40 font-bold cursor-pointer" htmlFor="main-countdown-toggle">Mostrar Cuenta Regresiva</Label>
                        <Switch 
                          id="main-countdown-toggle" 
                          checked={!!promotions[0].show_countdown}
                          onCheckedChange={(checked) => handlePromotionChange(0, "show_countdown", checked)}
                          className="data-[state=checked]:bg-black"
                        />
                      </div>
                      {promotions[0].show_countdown && (
                        <div className="space-y-2">
                          <Label className="text-[10px] uppercase tracking-widest text-black/40 font-bold">Fecha de Finalización (Formato ISO)</Label>
                          <Input 
                            type="text"
                            placeholder="2026-06-30T23:59:59-05:00"
                            value={promotions[0].countdown_date || ""}
                            onChange={(e) => handlePromotionChange(0, "countdown_date", e.target.value)}
                            className="admin-input h-12"
                          />
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Promotion 2 (RIGHT TOP SMALL CARD) */}
              <Card className="bg-white border-black/5 rounded-none shadow-sm overflow-hidden">
                <CardHeader className="p-8 border-b border-black/5 bg-[#F9FAFB] flex flex-row items-center justify-between">
                  <div>
                    <CardTitle className="text-base font-serif font-light">Tarjeta Secundaria Superior (Derecha Arriba)</CardTitle>
                    <CardDescription className="text-[9px] uppercase tracking-widest text-black/40 font-bold">Layout mediano ideal para promocionar atenciones logísticas (ej. Envío Gratis).</CardDescription>
                  </div>
                  <span className="bg-black text-white text-[8px] font-bold uppercase px-3 py-1 tracking-widest">
                    Banner 2
                  </span>
                </CardHeader>
                <CardContent className="p-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
                  {/* Visual Preview */}
                  <div className="relative aspect-[16/9] lg:aspect-auto lg:h-full bg-black/5 rounded-none overflow-hidden shrink-0 border border-black/5 group">
                    <img 
                      src={promotions[1].image_url} 
                      alt="" 
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-black/30 flex flex-col justify-end p-6 text-white">
                      <span className="text-[8px] uppercase tracking-[0.2em] text-white/85">{promotions[1].subtitle || "Etiqueta"}</span>
                      <h4 className="font-serif text-2xl font-light mt-1">{promotions[1].title || "Título"}</h4>
                      <p className="text-[10px] text-white/80 mt-1 font-light">{promotions[1].description}</p>
                    </div>
                  </div>

                  {/* Settings Column 1 */}
                  <div className="space-y-5">
                    <div className="space-y-2">
                      <Label className="text-[10px] uppercase tracking-widest text-black/40 font-bold">Título</Label>
                      <Input 
                        value={promotions[1].title}
                        onChange={(e) => handlePromotionChange(1, "title", e.target.value)}
                        className="admin-input h-12"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[10px] uppercase tracking-widest text-black/40 font-bold">Subtítulo / Etiqueta</Label>
                      <Input 
                        value={promotions[1].subtitle}
                        onChange={(e) => handlePromotionChange(1, "subtitle", e.target.value)}
                        className="admin-input h-12"
                      />
                    </div>
                  </div>

                  {/* Settings Column 2 */}
                  <div className="space-y-5">
                    <div className="space-y-2">
                      <Label className="text-[10px] uppercase tracking-widest text-black/40 font-bold">Descripción Corta</Label>
                      <Input 
                        value={promotions[1].description}
                        onChange={(e) => handlePromotionChange(1, "description", e.target.value)}
                        className="admin-input h-12"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[10px] uppercase tracking-widest text-black/40 font-bold">URL de Imagen (Cloudinary)</Label>
                      <Input 
                        value={promotions[1].image_url}
                        onChange={(e) => handlePromotionChange(1, "image_url", e.target.value)}
                        className="admin-input h-12"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[10px] uppercase tracking-widest text-black/40 font-bold">Enlace CTA</Label>
                      <Input 
                        value={promotions[1].link}
                        onChange={(e) => handlePromotionChange(1, "link", e.target.value)}
                        className="admin-input h-12"
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Promotion 3 (RIGHT BOTTOM SMALL CARD) */}
              <Card className="bg-white border-black/5 rounded-none shadow-sm overflow-hidden">
                <CardHeader className="p-8 border-b border-black/5 bg-[#F9FAFB] flex flex-row items-center justify-between">
                  <div>
                    <CardTitle className="text-base font-serif font-light">Tarjeta Secundaria Inferior (Derecha Abajo)</CardTitle>
                    <CardDescription className="text-[9px] uppercase tracking-widest text-black/40 font-bold">Layout mediano ideal para promocionar colecciones efímeras o productos en edición limitada.</CardDescription>
                  </div>
                  <span className="bg-black text-white text-[8px] font-bold uppercase px-3 py-1 tracking-widest">
                    Banner 3
                  </span>
                </CardHeader>
                <CardContent className="p-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
                  {/* Visual Preview */}
                  <div className="relative aspect-[16/9] lg:aspect-auto lg:h-full bg-black/5 rounded-none overflow-hidden shrink-0 border border-black/5 group">
                    <img 
                      src={promotions[2].image_url} 
                      alt="" 
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-black/35 flex flex-col justify-end p-6 text-white">
                      <span className="text-[8px] uppercase tracking-[0.2em] text-white/85">{promotions[2].subtitle || "Etiqueta"}</span>
                      <h4 className="font-serif text-2xl font-light mt-1">{promotions[2].title || "Título"}</h4>
                      <p className="text-[10px] text-white/80 mt-1 font-light">{promotions[2].description}</p>
                    </div>
                  </div>

                  {/* Settings Column 1 */}
                  <div className="space-y-5">
                    <div className="space-y-2">
                      <Label className="text-[10px] uppercase tracking-widest text-black/40 font-bold">Título</Label>
                      <Input 
                        value={promotions[2].title}
                        onChange={(e) => handlePromotionChange(2, "title", e.target.value)}
                        className="admin-input h-12"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[10px] uppercase tracking-widest text-black/40 font-bold">Subtítulo / Etiqueta</Label>
                      <Input 
                        value={promotions[2].subtitle}
                        onChange={(e) => handlePromotionChange(2, "subtitle", e.target.value)}
                        className="admin-input h-12"
                      />
                    </div>
                  </div>

                  {/* Settings Column 2 */}
                  <div className="space-y-5">
                    <div className="space-y-2">
                      <Label className="text-[10px] uppercase tracking-widest text-black/40 font-bold">Descripción Corta</Label>
                      <Input 
                        value={promotions[2].description}
                        onChange={(e) => handlePromotionChange(2, "description", e.target.value)}
                        className="admin-input h-12"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[10px] uppercase tracking-widest text-black/40 font-bold">URL de Imagen (Cloudinary)</Label>
                      <Input 
                        value={promotions[2].image_url}
                        onChange={(e) => handlePromotionChange(2, "image_url", e.target.value)}
                        className="admin-input h-12"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[10px] uppercase tracking-widest text-black/40 font-bold">Enlace CTA</Label>
                      <Input 
                        value={promotions[2].link}
                        onChange={(e) => handlePromotionChange(2, "link", e.target.value)}
                        className="admin-input h-12"
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          <div className="flex justify-end pt-10 border-t border-black/5">
            <Button 
              disabled={isSavingPromotions || promotions.length !== 3}
              onClick={handleSavePromotions}
              className="admin-btn-primary min-w-[280px] h-14"
            >
              {isSavingPromotions ? (
                <div className="flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Actualizando Promociones...
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  Publicar Promociones Visuales
                  <Save className="w-4 h-4" />
                </div>
              )}
            </Button>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
