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
import { toast } from "sonner"
import { fallbackCategories } from "@/lib/constants"
import { SPEC_FIELDS, normalizeSpecs } from "@/lib/product-specs"
import { useConfirm } from "@/components/admin/confirm-dialog"
import { VariantsEditor, type VariantRow } from "@/components/admin/variants-editor"
import { cleanVariantsInput } from "@/lib/variants"

const GALLERY_MAX = 8

/** Form state for a product (strings for inputs; converted back on save). */
function formFromProduct(product?: Product | null) {
    return {
        name: product?.name || "",
        slug: product?.slug || "",
        status: (product?.status === "draft" ? "draft" : "active") as "active" | "draft",
        sku: product?.sku || "",
        short_description: product?.short_description || "",
        description: product?.description || "",
        price: product?.price?.toString() || "",
        compare_at_price: product?.compare_at_price ? String(product.compare_at_price) : "",
        category_id: product?.category_id || "",
        image_url: product?.image_url || "",
        image_alt: product?.image_alt || "",
        gallery: (product?.gallery || []).map((g) => ({ url: g.url, alt: g.alt || "" })),
        video_url: product?.video_url || "",
        stock_quantity: product?.stock_quantity?.toString() || "10",
        low_stock_threshold: product?.low_stock_threshold?.toString() || "5",
        in_stock: product?.in_stock ?? true,
        featured: product?.featured ?? false,
        lifestyle_image_url: product?.lifestyle_image_url || "",
        meta_title: product?.meta_title || "",
        meta_description: product?.meta_description || "",
        collection_id: product?.collection_id || "",
        details: Object.fromEntries(
            SPEC_FIELDS.map(({ key }) => [key, normalizeSpecs(product?.details)[key] ?? ""])
        ) as Record<(typeof SPEC_FIELDS)[number]["key"], string>,
        variant_label: product?.variant_label || "",
        variants: [...(product?.variants ?? [])]
            .sort((a, b) => (a.position ?? 0) - (b.position ?? 0))
            .map((v): VariantRow => ({
                id: v.id,
                name: v.name,
                sku: v.sku || "",
                price: v.price != null ? String(v.price) : "",
                stock_quantity: String(v.stock_quantity ?? 0),
                is_active: v.is_active !== false,
            })),
    }
}

const labelClass = "text-[9px] uppercase tracking-[0.2em] text-black/60 font-bold"
const hintClass = "text-[10px] text-black/60"

interface ProductModalProps {
    product?: Product | null
    isOpen: boolean
    onClose: () => void
    onSave: (product: Partial<Product>) => Promise<void>
}

export function ProductModal({ product, isOpen, onClose, onSave }: ProductModalProps) {
    const [confirm, confirmDialog] = useConfirm()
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
    const [formData, setFormData] = useState(() => formFromProduct(product))
    const [uploadingGallery, setUploadingGallery] = useState(false)
    const galleryInputRef = useRef<HTMLInputElement>(null)

    useEffect(() => {
        fetchCategories()
    }, [])

    // Fill the form each time the modal opens (or switches product) and remember that
    // starting point, so closing can warn about unsaved edits.
    useEffect(() => {
        setSubmitError("")
        setImageError("")
        const next = formFromProduct(product)
        setFormData(next)
        setInitialSnapshot(JSON.stringify(next))
    }, [product, isOpen])

    const isDirty = initialSnapshot !== "" && JSON.stringify(formData) !== initialSnapshot
    // With active options the piece's stock is their sum (kept by the database)
    const activeRows = formData.variants.filter((v) => v.is_active)
    const variantStock = activeRows.length ? String(activeRows.reduce((sum, v) => sum + (parseInt(v.stock_quantity, 10) || 0), 0)) : null

    // Escape inside the "discard changes?" dialog must not ask again
    const confirming = useRef(false)
    const requestClose = async () => {
        if (loading || confirming.current) return
        if (isDirty) {
            confirming.current = true
            const discard = await confirm({ title: "¿Descartar los cambios?", description: "Tienes cambios sin guardar en este producto.", confirmLabel: "Descartar", cancelLabel: "Seguir editando", tone: "danger" })
            // let the Escape that closed the dialog finish before listening again
            setTimeout(() => { confirming.current = false }, 0)
            if (!discard) return
        }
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
            // Admin list: every category, also the ones without products yet
            const res = await fetch("/api/admin/categories")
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
        const price = Number(formData.price)
        const compareAt = formData.compare_at_price ? Number(formData.compare_at_price) : null
        if (compareAt !== null && !(compareAt > price)) {
            setSubmitError("El precio antes de la oferta debe ser mayor que el precio actual.")
            return
        }
        const variantsCheck = cleanVariantsInput(
            formData.variants.map((v) => ({
                ...v,
                price: v.price.trim() === "" ? null : Number(v.price),
                stock_quantity: v.stock_quantity.trim() === "" ? 0 : Number(v.stock_quantity),
            })),
            price,
        )
        if ("error" in variantsCheck) {
            setSubmitError(`Variantes: ${variantsCheck.error}`)
            return
        }
        if (variantsCheck.variants.length > 0 && !formData.variant_label.trim()) {
            setSubmitError("Variantes: escribe qué cambia entre opciones (Largo, Talla…).")
            return
        }
        setImageError("")
        setLoading(true)
        try {
            await onSave({
                ...formData,
                id: product?.id,
                slug: formData.slug.trim() || undefined,
                price,
                compare_at_price: compareAt,
                stock_quantity: Number(variantStock ?? formData.stock_quantity),
                low_stock_threshold: Number(formData.low_stock_threshold || "5"),
                collection_id: formData.collection_id || null,
                gallery: formData.gallery.filter((g) => g.url),
                details: normalizeSpecs(formData.details),
                variant_label: formData.variant_label.trim() || null,
                variants: variantsCheck.variants,
            } as unknown as Partial<Product>)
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
                toast.error(errorData.error || "Error al subir la imagen");
            }
        } catch (error) {
            console.error("Error uploading image:", error);
            toast.error("Error al subir la imagen");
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

    const handleGalleryUpload = async (files: FileList | null) => {
        const room = GALLERY_MAX - formData.gallery.length
        const list = Array.from(files || []).filter((f) => f.type.startsWith("image/")).slice(0, room)
        if (list.length === 0) return
        setUploadingGallery(true)
        try {
            for (const file of list) {
                const uploadData = new FormData()
                uploadData.append("file", file)
                const res = await fetch("/api/admin/upload-cloudinary", { method: "POST", body: uploadData })
                const data = await res.json().catch(() => ({}))
                if (!res.ok || !data.url) {
                    setImageError(data.error || "No se pudo subir una imagen de la galería")
                    break
                }
                setFormData((prev) => ({ ...prev, gallery: [...prev.gallery, { url: data.url, alt: "" }] }))
            }
        } catch {
            setImageError("No se pudo subir una imagen de la galería")
        } finally {
            setUploadingGallery(false)
            if (galleryInputRef.current) galleryInputRef.current.value = ""
        }
    }

    const updateGallery = (index: number, patch: Partial<{ url: string; alt: string }> | null) => {
        setFormData((prev) => ({
            ...prev,
            gallery: patch === null
                ? prev.gallery.filter((_, i) => i !== index)
                : prev.gallery.map((g, i) => (i === index ? { ...g, ...patch } : g)),
        }))
    }

    const moveGallery = (index: number, delta: number) => {
        setFormData((prev) => {
            const next = [...prev.gallery]
            const target = index + delta
            if (target < 0 || target >= next.length) return prev
            ;[next[index], next[target]] = [next[target], next[index]]
            return { ...prev, gallery: next }
        })
    }

    const hasValidImage = (url: string) => url && !url.includes('placeholder') && url.length > 5;

    const handleGenerateSEO = async () => {
        if (!formData.name || !formData.description) {
            toast.error("Escribe primero el nombre y la descripción del producto.");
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
                toast.error(err.error || "Error al generar el SEO.");
            }
        } catch (error) {
            console.error("Error generating SEO:", error);
            toast.error("Error al generar el SEO con IA.");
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

    // A row used as a collection stays a collection; an unused one can be either
    const usage = (c: Category) => c as Category & { as_category?: number; as_collection?: number }
    const baseCategories = allAvailableCategories.filter(c => isBaseCategory(c) || (usage(c).as_collection ?? 1) === 0);
    const collections = allAvailableCategories.filter(c => !isBaseCategory(c) && (usage(c).as_category ?? 0) === 0);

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
                            <p className="text-[9px] text-black/60 uppercase tracking-[0.3em] font-bold mt-1">Configuración de Inventario</p>
                        </div>
                    </div>
                    <Button variant="ghost" size="icon" onClick={requestClose} aria-label="Cerrar" className="h-10 w-10 rounded-none hover:bg-black/5 text-black/60 hover:text-black transition-colors">
                        <X className="h-5 w-5" />
                    </Button>
                </div>

                <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-8 space-y-8 custom-scrollbar">
                    {/* Basic Info */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2 col-span-full">
                            <Label htmlFor="name" className="text-[9px] uppercase tracking-[0.2em] text-black/60 font-bold">Nombre del Producto</Label>
                            <input
                                id="name"
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                required
                                className="admin-input h-14"
                                placeholder="Eje: Collar de Perlas Obsidian"
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="status" className={labelClass}>Estado</Label>
                            <Select
                                value={formData.status}
                                onValueChange={(value) => setFormData({ ...formData, status: value as "active" | "draft" })}
                            >
                                <SelectTrigger id="status" className="admin-input h-14 border-black/10 bg-white hover:border-black transition-colors">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent className="bg-white border-black/10 text-black z-200">
                                    <SelectItem value="active" className="focus:bg-black focus:text-white text-xs">Activo · visible en la tienda</SelectItem>
                                    <SelectItem value="draft" className="focus:bg-black focus:text-white text-xs">Borrador · oculto</SelectItem>
                                </SelectContent>
                            </Select>
                            <p className={hintClass}>El stock no cambia el estado: un producto activo sin stock se muestra como agotado.</p>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="slug" className={labelClass}>Enlace (URL)</Label>
                            <input
                                id="slug"
                                value={formData.slug}
                                onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                                className="admin-input h-14 text-xs"
                                placeholder="Se genera a partir del nombre"
                                spellCheck={false}
                            />
                            <p className={hintClass}>/producto/{formData.slug.trim() ? formData.slug.trim().toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") : "…"}</p>
                        </div>

                        <div className="space-y-2 col-span-full">
                            <Label htmlFor="short_description" className={labelClass}>Descripción corta</Label>
                            <input
                                id="short_description"
                                value={formData.short_description}
                                onChange={(e) => setFormData({ ...formData, short_description: e.target.value })}
                                maxLength={300}
                                className="admin-input h-12 text-sm"
                                placeholder="Una frase que se muestra junto al precio"
                            />
                            <p className={hintClass}>{formData.short_description.length}/300</p>
                        </div>

                        <div className="space-y-2 col-span-full">
                            <Label htmlFor="description" className="text-[9px] uppercase tracking-[0.2em] text-black/60 font-bold">Descripción Comercial</Label>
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
                            <Label htmlFor="price" className="text-[9px] uppercase tracking-[0.2em] text-black/60 font-bold">Precio Unitario (S/)</Label>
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
                            <Label htmlFor="stock" className="text-[9px] uppercase tracking-[0.2em] text-black/60 font-bold">Stock Disponible</Label>
                            <input
                                id="stock"
                                type="number"
                                min="0"
                                value={variantStock ?? formData.stock_quantity}
                                onChange={(e) => setFormData({ ...formData, stock_quantity: e.target.value })}
                                required
                                readOnly={variantStock !== null}
                                aria-describedby={variantStock !== null ? "stock-from-variants" : undefined}
                                className={cn("admin-input h-14 font-bold", variantStock !== null && "bg-black/5 text-black/60")}
                                placeholder="10"
                            />
                            {variantStock !== null && (
                                <p id="stock-from-variants" className={hintClass}>Suma del stock de sus variantes activas.</p>
                            )}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="compare_at_price" className={labelClass}>Precio antes de la oferta (S/)</Label>
                            <input
                                id="compare_at_price"
                                type="number"
                                step="0.01"
                                min="0"
                                value={formData.compare_at_price}
                                onChange={(e) => setFormData({ ...formData, compare_at_price: e.target.value })}
                                className="admin-input h-14"
                                placeholder="Vacío si no está en oferta"
                            />
                            {formData.compare_at_price && formData.price && !(parseFloat(formData.compare_at_price) > parseFloat(formData.price)) ? (
                                <p className="text-[10px] text-amber-700 font-medium">
                                    Debe ser mayor que el precio actual. Así la tienda no muestra la oferta: corrígelo o déjalo vacío para poder guardar.
                                </p>
                            ) : (
                                <p className={hintClass}>Se muestra tachado. Debe ser mayor que el precio actual.</p>
                            )}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="low_stock_threshold" className={labelClass}>Aviso de stock bajo</Label>
                            <input
                                id="low_stock_threshold"
                                type="number"
                                min="0"
                                value={formData.low_stock_threshold}
                                onChange={(e) => setFormData({ ...formData, low_stock_threshold: e.target.value })}
                                className="admin-input h-14"
                                placeholder="5"
                            />
                            <p className={hintClass}>El panel avisa cuando quedan estas unidades o menos.</p>
                        </div>

                        <VariantsEditor
                            label={formData.variant_label}
                            rows={formData.variants}
                            basePrice={formData.price}
                            onChange={({ label, rows }) => setFormData({ ...formData, variant_label: label, variants: rows })}
                        />

                        <div className="space-y-2 col-span-full">
                            <Label htmlFor="sku" className={labelClass}>SKU (código interno)</Label>
                            <input
                                id="sku"
                                value={formData.sku}
                                onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                                maxLength={64}
                                className="admin-input h-12 text-xs uppercase"
                                placeholder="Ej: COL-PER-001"
                                spellCheck={false}
                            />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 col-span-full">
                            <div className="space-y-2">
                                <Label htmlFor="category" className="text-[9px] uppercase tracking-[0.2em] text-black/60 font-bold">Categoría Principal *</Label>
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
                                <Label htmlFor="collection" className="text-[9px] uppercase tracking-[0.2em] text-black/60 font-bold">Colección (Opcional)</Label>
                                <Select
                                    value={formData.collection_id}
                                    onValueChange={(value) => setFormData({ ...formData, collection_id: value === "none" ? "" : value })}
                                >
                                    <SelectTrigger className="admin-input h-14 border-black/10 bg-white hover:border-black transition-colors">
                                        <SelectValue placeholder="Ninguna..." />
                                    </SelectTrigger>
                                    <SelectContent className="bg-white border-black/10 text-black z-200">
                                        <SelectItem value="none" className="focus:bg-black focus:text-white uppercase text-[10px] font-bold tracking-widest text-black/60">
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
                            <Label className="text-[9px] uppercase tracking-[0.2em] text-black/60 font-bold">Configuración Visual</Label>
                            <div className="flex items-center gap-8 h-14 px-6 bg-black/5 border border-black/5 rounded-none">
                                <div className="flex items-center gap-3">
                                    <Switch
                                        id="in_stock"
                                        checked={formData.in_stock}
                                        onCheckedChange={(checked) => setFormData({ ...formData, in_stock: checked })}
                                    />
                                    <Label htmlFor="in_stock" className="text-[10px] uppercase font-bold tracking-widest">A la venta</Label>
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

                    {/* Ficha técnica — shown on the product page */}
                    <fieldset className="space-y-5 pt-6 border-t border-black/5">
                        <legend className="text-[9px] uppercase tracking-[0.3em] text-black/60 font-bold">Ficha técnica</legend>
                        <p className={hintClass}>Indica el material, las medidas y el tipo de cierre cuando corresponda. Añade fotos con fondo neutro, un detalle y una vista de uso para mostrar la escala.</p>
                        {(!formData.details.material.trim() || !formData.details.dimensions.trim()) && (
                            <p className="text-sm text-warning" role="status">
                                Faltan datos para comparar esta pieza. La tienda ofrecerá consultarlos por WhatsApp.
                            </p>
                        )}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {SPEC_FIELDS.map((field) => {
                                const id = `spec-${field.key}`
                                const value = formData.details[field.key]
                                const onChange = (v: string) =>
                                    setFormData({ ...formData, details: { ...formData.details, [field.key]: v.slice(0, field.max) } })
                                return field.key === "care" ? (
                                    <div key={field.key} className="space-y-2 col-span-full">
                                        <Label htmlFor={id} className={labelClass}>{field.label}</Label>
                                        <textarea
                                            id={id}
                                            value={value}
                                            onChange={(e) => onChange(e.target.value)}
                                            maxLength={field.max}
                                            rows={3}
                                            className="admin-input py-3 text-xs min-h-[84px]"
                                            placeholder={field.placeholder}
                                        />
                                    </div>
                                ) : (
                                    <div key={field.key} className="space-y-2">
                                        <Label htmlFor={id} className={labelClass}>{field.label}</Label>
                                        <input
                                            id={id}
                                            value={value}
                                            onChange={(e) => onChange(e.target.value)}
                                            maxLength={field.max}
                                            className="admin-input h-12 text-xs"
                                            placeholder={field.placeholder}
                                        />
                                    </div>
                                )
                            })}
                        </div>
                    </fieldset>

                    {/* Media — Cloudinary Upload Flow */}
                    <div className="space-y-5 pt-6 border-t border-black/5">
                        <div className="flex items-center justify-between">
                            <p className="text-[9px] uppercase tracking-[0.3em] text-black/60 font-bold">Imágenes del Producto</p>
                            <span className="text-[8px] text-black/60 uppercase tracking-widest font-medium flex items-center gap-1.5">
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
                                <Label className="text-[9px] uppercase tracking-[0.2em] text-black/60 font-bold">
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
                                            <span className="text-[10px] text-black/60 uppercase tracking-widest font-bold animate-pulse">Subiendo a Cloudinary...</span>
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
                                                <p className="text-xs font-bold text-black/60">Arrastra o haz clic</p>
                                                <p className="text-[9px] text-black/60">JPG, PNG, WEBP</p>
                                                <p className="text-[9px] text-black/60">📱 Celular &nbsp;·&nbsp; 💻 Computadora</p>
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
                                <Label className="text-[9px] uppercase tracking-[0.2em] text-black/60 font-bold">
                                    Imagen Hover <span className="text-black/60 font-normal">(Opcional)</span>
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
                                            <span className="text-[10px] text-black/60 uppercase tracking-widest font-bold animate-pulse">Subiendo a Cloudinary...</span>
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
                                                <p className="text-xs font-bold text-black/60">Imagen al hacer hover</p>
                                                <p className="text-[9px] text-black/60">Se muestra en la tienda</p>
                                                <p className="text-[9px] text-black/60">al pasar el cursor</p>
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
                        <div className="space-y-2">
                            <Label htmlFor="image_alt" className={labelClass}>Texto alternativo de la imagen principal</Label>
                            <input
                                id="image_alt"
                                value={formData.image_alt}
                                onChange={(e) => setFormData({ ...formData, image_alt: e.target.value })}
                                maxLength={200}
                                className="admin-input h-12 text-sm"
                                placeholder={formData.name ? `Ej: ${formData.name} sobre fondo blanco` : "Describe la foto para lectores de pantalla y Google"}
                            />
                            <p className={hintClass}>Si lo dejas vacío se usa el nombre del producto.</p>
                        </div>

                        {/* Gallery: extra photos for the product page, each with its own alt text */}
                        <div className="space-y-3">
                            <div className="flex items-center justify-between">
                                <Label className={labelClass}>Galería ({formData.gallery.length}/{GALLERY_MAX})</Label>
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    disabled={uploadingGallery || formData.gallery.length >= GALLERY_MAX}
                                    onClick={() => galleryInputRef.current?.click()}
                                    className="h-8 text-[9px] uppercase tracking-widest font-bold border-black/20 hover:bg-black hover:text-white"
                                >
                                    {uploadingGallery ? <Loader2 className="w-3 h-3 animate-spin mr-2" /> : <Upload className="w-3 h-3 mr-2" />}
                                    {uploadingGallery ? "Subiendo…" : "Añadir fotos"}
                                </Button>
                                <input
                                    ref={galleryInputRef}
                                    type="file"
                                    accept="image/*"
                                    multiple
                                    className="hidden"
                                    onChange={(e) => handleGalleryUpload(e.target.files)}
                                />
                            </div>
                            {formData.gallery.length === 0 ? (
                                <p className={hintClass}>Fotos adicionales para la página del producto: detalle, cierre, puesta.</p>
                            ) : (
                                <ul className="space-y-2">
                                    {formData.gallery.map((img, i) => (
                                        <li key={`${img.url}-${i}`} className="flex items-center gap-3 p-2 border border-black/10">
                                            <NextImage src={img.url} alt={img.alt || `Foto ${i + 1}`} width={56} height={56} className="w-14 h-14 object-cover shrink-0 bg-black/5" />
                                            <input
                                                aria-label={`Texto alternativo de la foto ${i + 1}`}
                                                value={img.alt}
                                                onChange={(e) => updateGallery(i, { alt: e.target.value })}
                                                maxLength={200}
                                                className="admin-input h-10 text-xs flex-1"
                                                placeholder="Texto alternativo"
                                            />
                                            <div className="flex shrink-0">
                                                <Button type="button" variant="ghost" size="icon" className="h-8 w-8" disabled={i === 0} onClick={() => moveGallery(i, -1)} aria-label={`Subir la foto ${i + 1}`}>↑</Button>
                                                <Button type="button" variant="ghost" size="icon" className="h-8 w-8" disabled={i === formData.gallery.length - 1} onClick={() => moveGallery(i, 1)} aria-label={`Bajar la foto ${i + 1}`}>↓</Button>
                                                <Button type="button" variant="ghost" size="icon" className="h-8 w-8 text-red-600 hover:text-red-700" onClick={() => updateGallery(i, null)} aria-label={`Quitar la foto ${i + 1}`}>
                                                    <X className="w-4 h-4" />
                                                </Button>
                                            </div>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="video_url" className={labelClass}>Vídeo corto (URL MP4, opcional)</Label>
                            <input
                                id="video_url"
                                type="url"
                                value={formData.video_url}
                                onChange={(e) => setFormData({ ...formData, video_url: e.target.value })}
                                className="admin-input h-12 text-xs"
                                placeholder="https://res.cloudinary.com/…/video.mp4"
                                spellCheck={false}
                            />
                            <p className={hintClass}>Se reproduce sin sonido al pasar el cursor en la tienda. Ideal 3-4 segundos.</p>
                        </div>

                        <p className="text-[8px] text-black/60 italic">Las imágenes se suben automáticamente a Cloudinary CDN. La base de datos solo almacena la URL, nunca archivos binarios.</p>
                    </div>

                    {/* SEO Optimization */}
                    <div className="space-y-6 pt-6 border-t border-black/5">
                        <div className="flex items-center justify-between">
                            <p className="text-[9px] uppercase tracking-[0.3em] text-black/60 font-bold">Optimización SEO</p>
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
                                <Label htmlFor="meta_title" className="text-[9px] uppercase tracking-[0.2em] text-black/60 font-bold">Meta Título (SEO)</Label>
                                <input
                                    id="meta_title"
                                    value={formData.meta_title}
                                    onChange={(e) => setFormData({ ...formData, meta_title: e.target.value })}
                                    className="admin-input h-10 text-xs"
                                    placeholder="Título para Google..."
                                />
                                <p className="text-[9px] text-black/60 italic font-bold">Recomendado: Máximo 60 caracteres.</p>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="meta_description" className="text-[9px] uppercase tracking-[0.2em] text-black/60 font-bold">Meta Descripción (SEO)</Label>
                                <textarea
                                    id="meta_description"
                                    value={formData.meta_description}
                                    onChange={(e) => setFormData({ ...formData, meta_description: e.target.value })}
                                    rows={2}
                                    className="admin-input min-h-5 py-3 resize-none text-xs"
                                    placeholder="Breve resumen para los resultados de búsqueda..."
                                />
                                <p className="text-[9px] text-black/60 italic font-bold">Recomendado: Máximo 160 caracteres.</p>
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
                    <Button type="button" variant="ghost" onClick={requestClose} className="flex-1 h-12 uppercase tracking-[0.3em] text-[10px] font-bold text-black/60 hover:text-black hover:bg-black/5 transition-all">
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
                                {product ? "Guardar cambios" : formData.status === "draft" ? "Guardar borrador" : "Publicar producto"}
                            </>
                        )}
                    </Button>
                </div>
            </div>
            {confirmDialog}
        </div>
    )
}
