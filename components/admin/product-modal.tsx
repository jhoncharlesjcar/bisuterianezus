"use client"

import { useState, useEffect, useRef } from "react"
import NextImage from "next/image"
import { X, Upload, Save, AlertCircle, Wand2, Image as ImageIcon, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import type { Product, Category } from "@/lib/types"
import { cn } from "@/lib/utils"
import { fallbackCategories } from "@/lib/constants"

interface ProductModalProps {
    product?: Product | null
    isOpen: boolean
    onClose: () => void
    onSave: (product: Partial<Product>) => Promise<void>
}

export function ProductModal({ product, isOpen, onClose, onSave }: ProductModalProps) {
    const [loading, setLoading] = useState(false)
    const [uploadingMain, setUploadingMain] = useState(false)
    const [uploadingHover, setUploadingHover] = useState(false)
    const [isDraggingMain, setIsDraggingMain] = useState(false)
    const [isDraggingHover, setIsDraggingHover] = useState(false)
    const [imageError, setImageError] = useState("")
    const [submitError, setSubmitError] = useState("")
    const [initialSnapshot, setInitialSnapshot] = useState("")
    const mainInputRef = useRef<HTMLInputElement>(null)
    const hoverInputRef = useRef<HTMLInputElement>(null)
    const [generatingSeo, setGeneratingSeo] = useState(false)
    const [categories, setCategories] = useState<Category[]>([])
    const [formData, setFormData] = useState({
        name: product?.name || "",
        description: product?.description || "",
        price: product?.price?.toString() || "",
        category_id: product?.category_id || "",
        image_url: product?.image_url || "",
        stock_quantity: product?.stock_quantity?.toString() || "10",
        in_stock: product?.in_stock ?? true,
        featured: product?.featured ?? false,
        lifestyle_image_url: product?.lifestyle_image_url || "",
        meta_title: product?.meta_title || "",
        meta_description: product?.meta_description || "",
        collection_id: product?.collection_id || "",
    })

    useEffect(() => {
        fetchCategories()
    }, [])

    // Fill the form each time the modal opens (or switches product) and remember that
    // starting point, so closing can warn about unsaved edits.
    useEffect(() => {
        setSubmitError("")
        setImageError("")
        const next = {
            name: product?.name || "",
            description: product?.description || "",
            price: product?.price?.toString() || "",
            category_id: product?.category_id || "",
            image_url: product?.image_url || "",
            stock_quantity: product?.stock_quantity?.toString() || "10",
            in_stock: product?.in_stock ?? true,
            featured: product?.featured ?? false,
            lifestyle_image_url: product?.lifestyle_image_url || "",
            meta_title: product?.meta_title || "",
            meta_description: product?.meta_description || "",
            collection_id: product?.collection_id || "",
        }
        setFormData(next)
        setInitialSnapshot(JSON.stringify(next))
    }, [product, isOpen])

    const isDirty = initialSnapshot !== "" && JSON.stringify(formData) !== initialSnapshot

    const requestClose = () => {
        if (loading) return
        if (isDirty && !confirm("Tienes cambios sin guardar. ¿Cerrar y descartarlos?")) return
        onClose()
    }

    useEffect(() => {
        if (!isOpen) return
        const onKeyDown = (e: KeyboardEvent) => {
            // Radix selects handle their own Escape; only close when no popup is open
            if (e.key === "Escape" && !document.querySelector("[data-radix-popper-content-wrapper]")) {
                requestClose()
            }
        }
        window.addEventListener("keydown", onKeyDown)
        return () => window.removeEventListener("keydown", onKeyDown)
    })

    const fetchCategories = async () => {
        try {
            const res = await fetch("/api/categories")
            if (res.ok) {
                const data = await res.json()
                setCategories(data.categories || [])
            }
        } catch (error) {
            console.error("Error fetching categories:", error)
        }
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setSubmitError("")
        if (!formData.category_id) {
            setSubmitError("Elige una categoría principal antes de guardar.")
            return
        }
        if (!formData.image_url || formData.image_url.includes('placeholder')) {
            setImageError("Sube una imagen principal antes de guardar el producto")
            return
        }
        setImageError("")
        setLoading(true)
        try {
            await onSave({
                ...formData,
                id: product?.id,
                price: parseFloat(formData.price),
                stock_quantity: parseInt(formData.stock_quantity),
                collection_id: formData.collection_id || null,
            } as Partial<Product>)
            onClose()
        } catch (error) {
            // The modal stays open with everything typed so the admin can fix and retry
            setSubmitError(error instanceof Error ? error.message : "No se pudo guardar el producto. Inténtalo de nuevo.")
        } finally {
            setLoading(false)
        }
    }

    const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>, field: 'image_url' | 'lifestyle_image_url') => {
        const file = e.target.files?.[0];
        if (!file) return;

        const isMain = field === 'image_url';
        if (isMain) setUploadingMain(true);
        else setUploadingHover(true);

        try {
            const uploadData = new FormData();
            uploadData.append("file", file);

            const res = await fetch("/api/admin/upload-cloudinary", {
                method: "POST",
                body: uploadData,
            });

            if (res.ok) {
                const data = await res.json();
                if (data.url) {
                    setFormData(prev => ({ ...prev, [field]: data.url }));
                }
            } else {
                const errorData = await res.json();
                alert(errorData.error || "Error al subir la imagen");
            }
        } catch (error) {
            console.error("Error uploading image:", error);
            alert("Error al subir la imagen");
        } finally {
            if (isMain) setUploadingMain(false);
            else setUploadingHover(false);
        }
    };

    const handleDrop = (e: React.DragEvent, field: 'image_url' | 'lifestyle_image_url') => {
        e.preventDefault();
        e.stopPropagation();
        setIsDraggingMain(false);
        setIsDraggingHover(false);
        const file = e.dataTransfer.files?.[0];
        if (file && file.type.startsWith('image/')) {
            const fakeEvent = { target: { files: [file] } } as unknown as React.ChangeEvent<HTMLInputElement>;
            handleImageUpload(fakeEvent, field);
        }
    };

    const hasValidImage = (url: string) => url && !url.includes('placeholder') && url.length > 5;

    const handleGenerateSEO = async () => {
        if (!formData.name || !formData.description) {
            alert("Por favor ingresa un nombre y una descripción comercial primero.");
            return;
        }

        setGeneratingSeo(true);
        try {
            const categoryName = categories.find(c => c.id === formData.category_id)?.name || "Bisutería";

            const res = await fetch("/api/admin/generate-seo", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    name: formData.name,
                    description: formData.description,
                    category: categoryName
                })
            });

            if (res.ok) {
                const data = await res.json();
                setFormData(prev => ({
                    ...prev,
                    meta_title: data.meta_title || prev.meta_title,
                    meta_description: data.meta_description || prev.meta_description
                }));
            } else {
                const err = await res.json();
                alert(err.error || "Error al generar el SEO.");
            }
        } catch (error) {
            console.error("Error generating SEO:", error);
            alert("Error al generar el SEO con IA.");
        } finally {
            setGeneratingSeo(false);
        }
    };

    const isBaseCategory = (c?: Category) => {
        if (!c) return false;
        const slug = (c.slug || "").toLowerCase();
        const name = (c.name || "").toLowerCase();
        return ["aretes", "collares", "pulseras", "carteras"].includes(slug) ||
               ["aretes", "collares", "pulseras", "carteras"].some(b => name.includes(b));
    };

    const safeCategories = (categories || []).filter((c): c is Category => Boolean(c));
    const allAvailableCategories = safeCategories.length > 0
        ? [...safeCategories, ...fallbackCategories.filter(f => Boolean(f) && !safeCategories.some(c => c && (c.slug || "").toLowerCase() === (f.slug || "").toLowerCase()))]
        : fallbackCategories;

    const baseCategories = allAvailableCategories.filter(isBaseCategory);
    const collections = allAvailableCategories.filter(c => !isBaseCategory(c));

    if (!isOpen) return null

    return (
        <div
            className="fixed inset-0 z-100 flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="product-modal-title"
        >
            <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={requestClose} />

            <div className="relative w-full max-w-2xl bg-white border border-black/5 rounded-none shadow-2xl overflow-hidden admin-animate-in max-h-[95vh] flex flex-col">
                {/* Modal Header */}
                <div className="p-8 border-b border-black/5 flex items-center justify-between bg-[#F9FAFB]">
                    <div className="flex items-center gap-4">
                        <div className="h-12 w-12 bg-black flex items-center justify-center">
                            <Upload className="h-5 w-5 text-white" strokeWidth={1.5} />
                        </div>
                        <div>
                            <h2 id="product-modal-title" className="text-xl font-serif font-light text-black uppercase tracking-tight">
                                {product ? "Editar" : "Nuevo"} <span className="font-bold">Producto</span>
                            </h2>
                            <p className="text-[9px] text-black/40 uppercase tracking-[0.3em] font-bold mt-1">Configuración de Inventario</p>
                        </div>
                    </div>
                    <Button variant="ghost" size="icon" onClick={requestClose} aria-label="Cerrar" className="h-10 w-10 rounded-none hover:bg-black/5 text-black/40 hover:text-black transition-colors">
                        <X className="h-5 w-5" />
                    </Button>
                </div>

                <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-8 space-y-8 custom-scrollbar">
                    {/* Basic Info */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2 col-span-full">
                            <Label htmlFor="name" className="text-[9px] uppercase tracking-[0.2em] text-black/40 font-bold">Nombre del Producto</Label>
                            <input
                                id="name"
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                required
                                className="admin-input h-14"
                                placeholder="Eje: Collar de Perlas Obsidian"
                            />
                        </div>

                        <div className="space-y-2 col-span-full">
                            <Label htmlFor="description" className="text-[9px] uppercase tracking-[0.2em] text-black/40 font-bold">Descripción Comercial</Label>
                            <textarea
                                id="description"
                                value={formData.description}
                                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                rows={4}
                                className="admin-input min-h-7.5 py-4 resize-none"
                                placeholder="Describe las características únicas..."
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="price" className="text-[9px] uppercase tracking-[0.2em] text-black/40 font-bold">Precio Unitario (S/)</Label>
                            <input
                                id="price"
                                type="number"
                                step="0.01"
                                min="0"
                                value={formData.price}
                                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                                required
                                className="admin-input h-14 font-bold"
                                placeholder="0.00"
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="stock" className="text-[9px] uppercase tracking-[0.2em] text-black/40 font-bold">Stock Disponible</Label>
                            <input
                                id="stock"
                                type="number"
                                min="0"
                                value={formData.stock_quantity}
                                onChange={(e) => setFormData({ ...formData, stock_quantity: e.target.value })}
                                required
                                className="admin-input h-14 font-bold"
                                placeholder="10"
                            />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 col-span-full">
                            <div className="space-y-2">
                                <Label htmlFor="category" className="text-[9px] uppercase tracking-[0.2em] text-black/40 font-bold">Categoría Principal *</Label>
                                <Select
                                    value={formData.category_id}
                                    onValueChange={(value) => setFormData({ ...formData, category_id: value })}
                                >
                                    <SelectTrigger className="admin-input h-14 border-black/10 bg-white hover:border-black transition-colors">
                                        <SelectValue placeholder="Seleccionar..." />
                                    </SelectTrigger>
                                    <SelectContent className="bg-white border-black/10 text-black z-200">
                                        {baseCategories.map((cat) => (
                                            <SelectItem key={cat.id} value={cat.id} className="focus:bg-black focus:text-white uppercase text-[10px] font-bold tracking-widest">
                                                {cat.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="collection" className="text-[9px] uppercase tracking-[0.2em] text-black/40 font-bold">Colección (Opcional)</Label>
                                <Select
                                    value={formData.collection_id}
                                    onValueChange={(value) => setFormData({ ...formData, collection_id: value === "none" ? "" : value })}
                                >
                                    <SelectTrigger className="admin-input h-14 border-black/10 bg-white hover:border-black transition-colors">
                                        <SelectValue placeholder="Ninguna..." />
                                    </SelectTrigger>
                                    <SelectContent className="bg-white border-black/10 text-black z-200">
                                        <SelectItem value="none" className="focus:bg-black focus:text-white uppercase text-[10px] font-bold tracking-widest text-black/50">
                                            Ninguna Colección
                                        </SelectItem>
                                        {collections.map((cat) => (
                                            <SelectItem key={cat.id} value={cat.id} className="focus:bg-black focus:text-white uppercase text-[10px] font-bold tracking-widest">
                                                {cat.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label className="text-[9px] uppercase tracking-[0.2em] text-black/40 font-bold">Configuración Visual</Label>
                            <div className="flex items-center gap-8 h-14 px-6 bg-black/5 border border-black/5 rounded-none">
                                <div className="flex items-center gap-3">
                                    <Switch
                                        id="in_stock"
                                        checked={formData.in_stock}
                                        onCheckedChange={(checked) => setFormData({ ...formData, in_stock: checked })}
                                    />
                                    <Label htmlFor="in_stock" className="text-[10px] uppercase font-bold tracking-widest">Venta</Label>
                                </div>
                                <div className="flex items-center gap-3">
                                    <Switch
                                        id="featured"
                                        checked={formData.featured}
                                        onCheckedChange={(checked) => setFormData({ ...formData, featured: checked })}
                                    />
                                    <Label htmlFor="featured" className="text-[10px] uppercase font-bold tracking-widest">Destacado</Label>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Media — Cloudinary Upload Flow */}
                    <div className="space-y-5 pt-6 border-t border-black/5">
                        <div className="flex items-center justify-between">
                            <p className="text-[9px] uppercase tracking-[0.3em] text-black/40 font-bold">Imágenes del Producto</p>
                            <span className="text-[8px] text-black/25 uppercase tracking-widest font-medium flex items-center gap-1.5">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block" />
                                Cloudinary CDN
                            </span>
                        </div>

                        {imageError && (
                            <div className="flex items-center gap-2.5 p-3 bg-red-50 border border-red-200">
                                <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
                                <span className="text-[11px] font-medium text-red-700">{imageError}</span>
                            </div>
                        )}

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {/* === Imagen Principal (Obligatoria) === */}
                            <div className="space-y-2">
                                <Label className="text-[9px] uppercase tracking-[0.2em] text-black/40 font-bold">
                                    Imagen Principal <span className="text-red-500">*</span>
                                </Label>
                                <div
                                    className={cn(
                                        "relative border-2 border-dashed transition-all duration-300 cursor-pointer min-h-55px flex items-center justify-center",
                                        isDraggingMain ? "border-black bg-black/5 scale-[1.01]" : "border-black/15 hover:border-black/30",
                                        hasValidImage(formData.image_url) ? "p-2 border-solid border-black/10 bg-black/2" : "p-6"
                                    )}
                                    onDragOver={(e) => { e.preventDefault(); setIsDraggingMain(true); }}
                                    onDragLeave={() => setIsDraggingMain(false)}
                                    onDrop={(e) => handleDrop(e, 'image_url')}
                                    onClick={() => !uploadingMain && mainInputRef.current?.click()}
                                >
                                    {uploadingMain ? (
                                        <div className="flex flex-col items-center gap-3 py-8">
                                            <Loader2 className="w-8 h-8 animate-spin text-black/40" />
                                            <span className="text-[10px] text-black/40 uppercase tracking-widest font-bold animate-pulse">Subiendo a Cloudinary...</span>
                                        </div>
                                    ) : hasValidImage(formData.image_url) ? (
                                        <div className="relative group w-full">
                                            <NextImage src={formData.image_url} alt="Principal" width={300} height={300} className="w-full h-48 object-contain mx-auto" />
                                            <button
                                                type="button"
                                                onClick={(e) => { e.stopPropagation(); setFormData(prev => ({ ...prev, image_url: '' })); }}
                                                className="absolute top-1 right-1 w-7 h-7 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-md hover:bg-red-600"
                                            >
                                                <X className="w-3.5 h-3.5" />
                                            </button>
                                            <p className="text-[8px] text-emerald-600/60 text-center mt-2 truncate px-2 font-medium">☁️ Almacenada en Cloudinary</p>
                                        </div>
                                    ) : (
                                        <div className="flex flex-col items-center gap-3 py-4">
                                            <div className="w-14 h-14 rounded-full bg-black/5 flex items-center justify-center">
                                                <Upload className="w-6 h-6 text-black/25" strokeWidth={1.5} />
                                            </div>
                                            <div className="text-center space-y-1">
                                                <p className="text-xs font-bold text-black/50">Arrastra o haz clic</p>
                                                <p className="text-[9px] text-black/30">JPG, PNG, WEBP</p>
                                                <p className="text-[9px] text-black/25">📱 Celular &nbsp;·&nbsp; 💻 Computadora</p>
                                            </div>
                                        </div>
                                    )}
                                    <input
                                        ref={mainInputRef}
                                        type="file"
                                        accept="image/*"
                                        onChange={(e) => { handleImageUpload(e, 'image_url'); setImageError(''); }}
                                        className="hidden"
                                        disabled={uploadingMain}
                                    />
                                </div>
                            </div>

                            {/* === Imagen Hover / Lifestyle (Opcional) === */}
                            <div className="space-y-2">
                                <Label className="text-[9px] uppercase tracking-[0.2em] text-black/40 font-bold">
                                    Imagen Hover <span className="text-black/20 font-normal">(Opcional)</span>
                                </Label>
                                <div
                                    className={cn(
                                        "relative border-2 border-dashed transition-all duration-300 cursor-pointer min-h-55px flex items-center justify-center",
                                        isDraggingHover ? "border-black bg-black/5 scale-[1.01]" : "border-black/15 hover:border-black/30",
                                        hasValidImage(formData.lifestyle_image_url) ? "p-2 border-solid border-black/10 bg-black/2" : "p-6"
                                    )}
                                    onDragOver={(e) => { e.preventDefault(); setIsDraggingHover(true); }}
                                    onDragLeave={() => setIsDraggingHover(false)}
                                    onDrop={(e) => handleDrop(e, 'lifestyle_image_url')}
                                    onClick={() => !uploadingHover && hoverInputRef.current?.click()}
                                >
                                    {uploadingHover ? (
                                        <div className="flex flex-col items-center gap-3 py-8">
                                            <Loader2 className="w-8 h-8 animate-spin text-black/40" />
                                            <span className="text-[10px] text-black/40 uppercase tracking-widest font-bold animate-pulse">Subiendo a Cloudinary...</span>
                                        </div>
                                    ) : hasValidImage(formData.lifestyle_image_url) ? (
                                        <div className="relative group w-full">
                                            <NextImage src={formData.lifestyle_image_url} alt="Hover" width={300} height={300} className="w-full h-48 object-contain mx-auto" />
                                            <button
                                                type="button"
                                                onClick={(e) => { e.stopPropagation(); setFormData(prev => ({ ...prev, lifestyle_image_url: '' })); }}
                                                className="absolute top-1 right-1 w-7 h-7 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-md hover:bg-red-600"
                                            >
                                                <X className="w-3.5 h-3.5" />
                                            </button>
                                            <p className="text-[8px] text-emerald-600/60 text-center mt-2 truncate px-2 font-medium">☁️ Almacenada en Cloudinary</p>
                                        </div>
                                    ) : (
                                        <div className="flex flex-col items-center gap-3 py-4">
                                            <div className="w-14 h-14 rounded-full bg-black/5 flex items-center justify-center">
                                                <ImageIcon className="w-6 h-6 text-black/25" strokeWidth={1.5} />
                                            </div>
                                            <div className="text-center space-y-1">
                                                <p className="text-xs font-bold text-black/50">Imagen al hacer hover</p>
                                                <p className="text-[9px] text-black/30">Se muestra en la tienda</p>
                                                <p className="text-[9px] text-black/30">al pasar el cursor</p>
                                            </div>
                                        </div>
                                    )}
                                    <input
                                        ref={hoverInputRef}
                                        type="file"
                                        accept="image/*"
                                        onChange={(e) => handleImageUpload(e, 'lifestyle_image_url')}
                                        className="hidden"
                                        disabled={uploadingHover}
                                    />
                                </div>
                            </div>
                        </div>
                        <p className="text-[8px] text-black/20 italic">Las imágenes se suben automáticamente a Cloudinary CDN. La base de datos solo almacena la URL, nunca archivos binarios.</p>
                    </div>

                    {/* SEO Optimization */}
                    <div className="space-y-6 pt-6 border-t border-black/5">
                        <div className="flex items-center justify-between">
                            <p className="text-[9px] uppercase tracking-[0.3em] text-black/40 font-bold">Optimización SEO</p>
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={handleGenerateSEO}
                                disabled={generatingSeo}
                                className="h-8 text-[9px] uppercase tracking-widest font-bold border-black/20 hover:bg-black hover:text-white transition-colors"
                            >
                                {generatingSeo ? <Loader2 className="w-3 h-3 animate-spin mr-2" /> : <Wand2 className="w-3 h-3 mr-2" />}
                                {generatingSeo ? "Generando..." : "Generar con IA"}
                            </Button>
                        </div>
                        <div className="space-y-6">
                            <div className="space-y-2">
                                <Label htmlFor="meta_title" className="text-[9px] uppercase tracking-[0.2em] text-black/40 font-bold">Meta Título (SEO)</Label>
                                <input
                                    id="meta_title"
                                    value={formData.meta_title}
                                    onChange={(e) => setFormData({ ...formData, meta_title: e.target.value })}
                                    className="admin-input h-10 text-xs"
                                    placeholder="Título para Google..."
                                />
                                <p className="text-[9px] text-black/20 italic font-bold">Recomendado: Máximo 60 caracteres.</p>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="meta_description" className="text-[9px] uppercase tracking-[0.2em] text-black/40 font-bold">Meta Descripción (SEO)</Label>
                                <textarea
                                    id="meta_description"
                                    value={formData.meta_description}
                                    onChange={(e) => setFormData({ ...formData, meta_description: e.target.value })}
                                    rows={2}
                                    className="admin-input min-h-5 py-3 resize-none text-xs"
                                    placeholder="Breve resumen para los resultados de búsqueda..."
                                />
                                <p className="text-[9px] text-black/20 italic font-bold">Recomendado: Máximo 160 caracteres.</p>
                            </div>
                        </div>
                    </div>
                </form>

                {/* Modal Footer */}
                {submitError && (
                    <div role="alert" className="mx-8 mt-4 flex items-start gap-2.5 p-3 bg-red-50 border border-red-200">
                        <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                        <span className="text-[11px] font-medium text-red-700">{submitError}</span>
                    </div>
                )}
                <div className="p-8 border-t border-black/5 bg-[#F9FAFB] flex gap-4">
                    <Button type="button" variant="ghost" onClick={requestClose} className="flex-1 h-12 uppercase tracking-[0.3em] text-[10px] font-bold text-black/40 hover:text-black hover:bg-black/5 transition-all">
                        Cancelar
                    </Button>
                    <Button
                        onClick={handleSubmit}
                        disabled={loading}
                        className="admin-btn-primary flex-1 h-12 gap-3"
                    >
                        {loading ? "Procesando..." : (
                            <>
                                <Save className="h-4 w-4" />
                                {product ? "Actualizar" : "Publicar"} Producto
                            </>
                        )}
                    </Button>
                </div>
            </div>
        </div>
    )
}
