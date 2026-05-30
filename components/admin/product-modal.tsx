"use client"

import { useState, useEffect } from "react"
import { X, Upload, Save, AlertCircle } from "lucide-react"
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

interface ProductModalProps {
    product?: Product | null
    isOpen: boolean
    onClose: () => void
    onSave: (product: Partial<Product>) => Promise<void>
}

export function ProductModal({ product, isOpen, onClose, onSave }: ProductModalProps) {
    const [loading, setLoading] = useState(false)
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
    })

    useEffect(() => {
        fetchCategories()
    }, [])

    useEffect(() => {
        if (product) {
            setFormData({
                name: product.name || "",
                description: product.description || "",
                price: product.price?.toString() || "",
                category_id: product.category_id || "",
                image_url: product.image_url || "",
                stock_quantity: product.stock_quantity?.toString() || "10",
                in_stock: product.in_stock ?? true,
                featured: product.featured ?? false,
                lifestyle_image_url: product.lifestyle_image_url || "",
                meta_title: product.meta_title || "",
                meta_description: product.meta_description || "",
            })
        } else {
            setFormData({
                name: "",
                description: "",
                price: "",
                category_id: "",
                image_url: "",
                stock_quantity: "10",
                in_stock: true,
                featured: false,
                lifestyle_image_url: "",
                meta_title: "",
                meta_description: "",
            })
        }
    }, [product])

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
        setLoading(true)
        try {
            await onSave({
                ...formData,
                id: product?.id,
                price: parseFloat(formData.price),
                stock_quantity: parseInt(formData.stock_quantity),
            })
            onClose()
        } catch (error) {
            console.error("Error saving product:", error)
        } finally {
            setLoading(false)
        }
    }

    if (!isOpen) return null

    return (
        <div className="fixed inset-0 z-100 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
            
            <div className="relative w-full max-w-2xl bg-white border border-black/5 rounded-none shadow-2xl overflow-hidden admin-animate-in max-h-[95vh] flex flex-col">
                {/* Modal Header */}
                <div className="p-8 border-b border-black/5 flex items-center justify-between bg-[#F9FAFB]">
                    <div className="flex items-center gap-4">
                        <div className="h-12 w-12 bg-black flex items-center justify-center">
                            <Upload className="h-5 w-5 text-white" strokeWidth={1.5} />
                        </div>
                        <div>
                            <h2 className="text-xl font-serif font-light text-black uppercase tracking-tight">
                                {product ? "Editar" : "Nuevo"} <span className="font-bold">Producto</span>
                            </h2>
                            <p className="text-[9px] text-black/40 uppercase tracking-[0.3em] font-bold mt-1">Configuración de Inventario</p>
                        </div>
                    </div>
                    <Button variant="ghost" size="icon" onClick={onClose} className="h-10 w-10 rounded-none hover:bg-black/5 text-black/40 hover:text-black transition-colors">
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
                                className="admin-input min-h-[120px] py-4 resize-none"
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

                        <div className="space-y-2">
                            <Label htmlFor="category" className="text-[9px] uppercase tracking-[0.2em] text-black/40 font-bold">Categoría</Label>
                            <Select
                                value={formData.category_id}
                                onValueChange={(value) => setFormData({ ...formData, category_id: value })}
                            >
                                <SelectTrigger className="admin-input h-14 border-black/10 bg-white hover:border-black transition-colors">
                                    <SelectValue placeholder="Seleccionar..." />
                                </SelectTrigger>
                                <SelectContent className="bg-white border-black/10 text-black z-200">
                                    {categories.map((cat) => (
                                        <SelectItem key={cat.id} value={cat.id} className="focus:bg-black focus:text-white uppercase text-[10px] font-bold tracking-widest">
                                            {cat.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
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

                    {/* Media */}
                    <div className="space-y-6 pt-6 border-t border-black/5">
                        <p className="text-[9px] uppercase tracking-[0.3em] text-black/40 font-bold">Multimedia</p>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <Label htmlFor="image" className="text-[9px] uppercase tracking-[0.2em] text-black/40 font-bold">URL Imagen Principal</Label>
                                <input
                                    id="image"
                                    value={formData.image_url}
                                    onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
                                    className="admin-input h-10 text-xs"
                                    placeholder="/images/producto.jpg"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="lifestyle_image" className="text-[9px] uppercase tracking-[0.2em] text-black/40 font-bold">URL Imagen Hover</Label>
                                <input
                                    id="lifestyle_image"
                                    value={formData.lifestyle_image_url}
                                    onChange={(e) => setFormData({ ...formData, lifestyle_image_url: e.target.value })}
                                    className="admin-input h-10 text-xs"
                                    placeholder="/images/hover.jpg"
                                />
                            </div>
                        </div>
                    </div>

                    {/* SEO Optimization */}
                    <div className="space-y-6 pt-6 border-t border-black/5">
                        <p className="text-[9px] uppercase tracking-[0.3em] text-black/40 font-bold">Optimización SEO</p>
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
                                    className="admin-input min-h-[80px] py-3 resize-none text-xs"
                                    placeholder="Breve resumen para los resultados de búsqueda..."
                                />
                                <p className="text-[9px] text-black/20 italic font-bold">Recomendado: Máximo 160 caracteres.</p>
                            </div>
                        </div>
                    </div>
                </form>

                {/* Modal Footer */}
                <div className="p-8 border-t border-black/5 bg-[#F9FAFB] flex gap-4">
                    <Button type="button" variant="ghost" onClick={onClose} className="flex-1 h-12 uppercase tracking-[0.3em] text-[10px] font-bold text-black/40 hover:text-black hover:bg-black/5 transition-all">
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
