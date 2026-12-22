"use client"

import { useState, useEffect, Suspense } from "react"
import { useBusinessWhatsApp } from "@/hooks/use-site-config"
import { useRouter, useSearchParams } from "next/navigation"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { motion, AnimatePresence } from "framer-motion"
import { useAuth } from "@/lib/auth-context"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { AccountError, AccountField, AccountLayout, accountButton } from "@/components/account/account-ui"
import { useWishlist } from "@/lib/wishlist-context"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { useToast } from "@/hooks/use-toast"
import { Loader2, Package, Heart, LogOut, ChevronDown } from "lucide-react"
import { formatPrice, cn } from "@/lib/utils"
import type { Order, Product } from "@/lib/types"
import Image from "next/image"
import Link from "next/link"
import { SiWhatsapp } from "@icons-pack/react-simple-icons"

const profileSchema = z.object({
  full_name: z.string().trim().min(2, "El nombre debe tener al menos 2 caracteres"),
  phone: z.string().optional(),
})

type ProfileForm = z.infer<typeof profileSchema>

const tabClass = "min-w-0 h-auto min-h-12 p-1 sm:px-5 border-0 border-b-2 border-transparent rounded-none text-[13px] sm:text-sm text-black/70 font-normal tracking-normal sm:tracking-[0.025rem] whitespace-normal flex-wrap gap-1 data-[state=active]:border-black data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:font-semibold data-[state=active]:text-black"

function ListError({ message, retry }: { message: string; retry: () => void }) {
  return (
    <div className="text-center py-8 space-y-5">
      <AccountError message={message} />
      <Button type="button" className={cn(accountButton, "max-w-64")} onClick={retry}>Volver a intentar</Button>
    </div>
  )
}

function ProfileContent() {
  const { user, profile, loading, signOut, updateProfile } = useAuth()
  const businessPhone = useBusinessWhatsApp()
  const searchParams = useSearchParams()
  const tabParam = searchParams ? searchParams.get("tab") : null
  const [activeTab, setActiveTab] = useState("profile")
  const userId = user?.id
  const [orderAttempt, setOrderAttempt] = useState(0)
  const [orderResult, setOrderResult] = useState<{ userId: string; attempt: number; data: Order[] | null }>()
  const orders = orderResult && orderResult.userId === userId && orderResult.attempt === orderAttempt
    ? orderResult.data : undefined
  const { items: wishlist, loading: loadingWishlist, loadError: wishlistError, retryLoad, removeFromWishlist } = useWishlist()
  const router = useRouter()
  const { toast } = useToast()

  useEffect(() => {
    if (tabParam === "wishlist") {
      setActiveTab("wishlist")
    } else if (tabParam === "pedidos" || tabParam === "orders") {
      setActiveTab("orders")
    } else if (tabParam === "profile") {
      setActiveTab("profile")
    }
  }, [tabParam])

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting: isUpdating },
    reset,
  } = useForm<ProfileForm>({
    resolver: zodResolver(profileSchema),
  })

  useEffect(() => {
    if (!loading && !user) {
      router.push("/login")
    }
  }, [user, loading, router])

  useEffect(() => {
    if (profile) {
      reset({
        full_name: profile.full_name || "",
        phone: profile.phone || "",
      })
    }
  }, [profile, reset])

  useEffect(() => {
    if (!userId) return
    let current = true
    async function loadOrders(id: string) {
      try {
        const { data, error } = await createClient()
          .from("orders")
          .select("*, items:order_items(*)")
          .eq("user_id", id)
          .order("created_at", { ascending: false })
        if (error) throw error
        if (current) setOrderResult({ userId: id, attempt: orderAttempt, data })
      } catch {
        if (current) setOrderResult({ userId: id, attempt: orderAttempt, data: null })
      }
    }
    void loadOrders(userId)
    return () => { current = false }
  }, [userId, orderAttempt])

  const onSubmit = async (data: ProfileForm) => {
    try {
      const { error } = await updateProfile(data)
      if (error) throw error
    } catch {
      setError("root", { message: "No se pudieron guardar los cambios. Inténtalo de nuevo." })
      return
    }
    toast({ title: "¡Éxito!", description: "Tu perfil ha sido actualizado" })
  }

  const handleSignOut = async () => {
    await signOut()
    router.push("/")
  }

  const handleBuyWishlistViaWhatsApp = () => {
    if (wishlist.length === 0) return

    const message = `¡Hola Nezus! ✨ Me gustaría comprar estos productos de mi lista de favoritos:\n\n${wishlist
      .map((item) => `• ${item.product ? item.product.name : "Producto"} - ${item.product ? formatPrice(item.product.price) : ""}`)
      .join("\n")}\n\n¿Me ayudan a coordinar el pedido?`

    const whatsappUrl = `https://wa.me/${businessPhone}?text=${encodeURIComponent(message)}`
    window.open(whatsappUrl, "_blank", "noopener,noreferrer")
  }

  const handleBuySingleViaWhatsApp = (product?: Product) => {
    if (!product) return
    const message = `¡Hola Nezus! ✨ Me gustaría comprar este producto de mis favoritos:\n\n• ${product.name} - ${formatPrice(product.price)}\n\n¿Me ayudan a coordinar el pago?`
    const whatsappUrl = `https://wa.me/${businessPhone}?text=${encodeURIComponent(message)}`
    window.open(whatsappUrl, "_blank", "noopener,noreferrer")
  }

  const getStatusBadge = (status: string) => {
    const defaultClasses = "font-normal text-xs tracking-normal rounded-none px-2 py-1 bg-transparent border-black/15 text-black";

    switch (status) {
      case 'pending':
        return <Badge className={cn(defaultClasses, "border-yellow-600/30 text-yellow-700 bg-yellow-50")} variant="outline">Pendiente</Badge>;
      case 'processing':
        return <Badge className={cn(defaultClasses, "border-[#8E8B82]/30 text-[#56514a] bg-[#8E8B82]/10")} variant="outline">Procesando</Badge>;
      case 'shipped':
        return <Badge className={cn(defaultClasses, "border-blue-600/30 text-blue-700 bg-blue-50")} variant="outline">Enviado</Badge>;
      case 'delivered':
        return <Badge className={cn(defaultClasses, "border-success/30 text-success bg-success/5")} variant="outline">Entregado</Badge>;
      case 'cancelled':
        return <Badge className={cn(defaultClasses, "border-danger/30 text-danger bg-danger/5")} variant="outline">Cancelado</Badge>;
      default:
        return <Badge className={defaultClasses} variant="outline">{status}</Badge>;
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f2efe9]">
        <Loader2 className="h-8 w-8 animate-spin text-black/60" strokeWidth={1} />
      </div>
    )
  }

  if (!user) return null

  return (
    <AccountLayout>
      <div className="mx-auto max-w-[960px] min-w-0">
        <div className="relative flex flex-col items-center text-center gap-2">
          <h1 className="font-serif font-medium text-[27px] lg:text-[36px] leading-[1.2] tracking-normal">Mi cuenta</h1>
          <p className="text-sm wrap-anywhere max-w-full sm:max-w-[60%]">Bienvenido de vuelta, {profile?.full_name || user.email}</p>
          <button type="button" onClick={handleSignOut}
            className="sm:absolute sm:top-0 sm:right-0 inline-flex min-h-11 items-center gap-2 text-[13px] underline underline-offset-4 hover:opacity-70">
            <LogOut className="size-4" strokeWidth={1.4} aria-hidden />
            Cerrar sesión
          </button>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="gap-7 sm:gap-10 mt-3 sm:mt-8">
          <TabsList aria-label="Mi cuenta" className="bg-white border-b border-black/15 w-full rounded-none h-auto p-0 grid grid-cols-[0.72fr_1fr_1.1fr] sm:grid-cols-3">
            <TabsTrigger value="profile" className={tabClass}>Perfil</TabsTrigger>
            <TabsTrigger value="orders" className={tabClass}>Pedidos {orders && <span>({orders.length})</span>}</TabsTrigger>
            <TabsTrigger value="wishlist" className={tabClass}>Favoritos {!loadingWishlist && !wishlistError && <span>({wishlist.length})</span>}</TabsTrigger>
          </TabsList>

          <TabsContent value="profile" className="min-w-0 mx-auto w-full max-w-[540px]">
            <h2 className="text-[21px] lg:text-[24px] font-serif font-medium text-center">Información personal</h2>
            <p className="mt-2 mb-5 text-sm text-center text-pretty">Actualiza tus datos de contacto para futuros pedidos.</p>
            <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-[15px]">
              <AccountField id="email" label="Correo electrónico" type="email" value={user.email || ""} readOnly />
              <AccountField id="full_name" label="Nombre completo" autoComplete="name" required
                error={errors.full_name?.message} {...register("full_name")} />
              <AccountField id="phone" label="Teléfono" type="tel" autoComplete="tel" {...register("phone")} />
              <AccountError message={errors.root?.message} />
              <Button type="submit" disabled={isUpdating} className={accountButton}>
                {isUpdating && <Loader2 className="size-4 animate-spin" aria-hidden />}
                {isUpdating ? "Guardando…" : "Guardar cambios"}
              </Button>
            </form>
          </TabsContent>

          <TabsContent value="orders" className="min-w-0">
            {orders === undefined ? (
              <div role="status" aria-label="Cargando pedidos" className="flex justify-center py-16">
                <Loader2 className="h-8 w-8 animate-spin text-black/30" strokeWidth={1} />
              </div>
            ) : orders === null ? (
              <ListError message="No pudimos cargar tus pedidos." retry={() => setOrderAttempt(n => n + 1)} />
            ) : orders.length === 0 ? (
              <div className="text-center py-8">
                <Package className="h-10 w-10 mx-auto text-black/20 mb-6" strokeWidth={1} />
                <h3 className="text-[21px] font-serif font-medium mb-3">No tienes pedidos aún</h3>
                <p className="text-black/75 text-sm mb-6">
                  Tus futuras compras aparecerán en esta sección.
                </p>
                <Button
                  asChild
                  className={cn(accountButton, "max-w-64")}
                >
                  <Link href="/tienda">Explorar la tienda</Link>
                </Button>
              </div>
            ) : (
              <div className="space-y-6">
                <AnimatePresence>
                  {orders.map((order, index) => (
                    <motion.div
                      key={order.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: Math.min(index, 8) * 0.06 }}
                      className="bg-[#faf9f7] p-4 sm:p-7 grid sm:grid-cols-[1fr_auto] gap-4 sm:gap-6 items-center wrap-anywhere"
                    >
                      <div className="flex-1">
                        <div className="flex flex-wrap items-center gap-3 mb-3">
                          <h3 className="font-sans text-sm sm:text-base tracking-normal font-semibold">Pedido #{order.order_number || order.id.slice(0, 8)}</h3>
                          {getStatusBadge(order.status)}
                        </div>
                        <p className="text-[13px] text-black/75 mb-1">
                          {new Date(order.created_at).toLocaleDateString("es-PE", {
                            year: "numeric",
                            month: "long",
                            day: "numeric",
                          })}
                        </p>
                        <p className="text-sm font-normal text-black/75">
                          {order.items?.length || 0} {(order.items?.length === 1) ? 'artículo' : 'artículos'}
                        </p>
                        {(order.status === "shipped" || order.status === "delivered") && (order.tracking_number || order.carrier) && (
                          <p className="mt-3 text-xs text-black/70">
                            <span className="text-[13px] text-black/75 mr-2">Seguimiento</span>
                            {order.carrier && <span>{order.carrier}</span>}
                            {order.carrier && order.tracking_number && <span className="text-black/60"> · </span>}
                            {order.tracking_number && <span className="font-mono select-all">{order.tracking_number}</span>}
                          </p>
                        )}
                      </div>
                      <p className="text-base font-semibold tabular-nums">{formatPrice(order.total)}</p>
                      {!!order.items?.length && (
                        <details className="sm:col-span-2 group border-t border-black/15">
                          <summary className="inline-flex min-h-11 cursor-pointer items-center gap-2 text-sm underline underline-offset-4">
                            Ver detalles <ChevronDown className="size-4 group-open:rotate-180" aria-hidden />
                          </summary>
                          <ul className="space-y-2 text-sm">
                            {order.items.map(line => (
                              <li key={line.id} className="flex flex-wrap justify-between gap-2">
                                <span>{line.quantity} × {line.product_name}</span>
                                <span className="tabular-nums">{formatPrice(line.total_price)}</span>
                              </li>
                            ))}
                          </ul>
                        </details>
                      )}
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            )}
          </TabsContent>

          <TabsContent value="wishlist" className="min-w-0">
            {loadingWishlist ? (
              <div role="status" aria-label="Cargando favoritos" className="flex justify-center py-16">
                <Loader2 className="h-8 w-8 animate-spin text-black/30" strokeWidth={1} />
              </div>
            ) : wishlistError ? (
              <ListError message="No pudimos cargar tus favoritos." retry={retryLoad} />
            ) : wishlist.length === 0 ? (
              <div className="text-center py-8">
                <Heart className="h-10 w-10 mx-auto text-black/20 mb-6" strokeWidth={1} />
                <h3 className="text-[21px] font-serif font-medium mb-3">Tu lista de deseos está vacía</h3>
                <p className="text-black/75 text-sm mb-6">
                  Guarda tus piezas favoritas para comprarlas más tarde.
                </p>
                <Button
                  asChild
                  className={cn(accountButton, "max-w-64")}
                >
                  <Link href="/tienda">Descubrir la colección</Link>
                </Button>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="flex justify-center">
                  <Button
                    onClick={handleBuyWishlistViaWhatsApp}
                    className={cn(accountButton, "max-w-sm")}
                  >
                    <SiWhatsapp className="w-4 h-4" />
                    Comprar favoritos por WhatsApp
                  </Button>
                </div>

                <div className="grid grid-cols-1 min-[480px]:grid-cols-2 lg:grid-cols-3 gap-x-3 gap-y-8">
                  <AnimatePresence>
                    {wishlist.map((item, index) => (
                      <motion.div
                        key={item.id}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 8 }}
                        transition={{ delay: Math.min(index, 8) * 0.06 }}
                        className="group"
                      >
                        {item.product && (
                          <>
                            <div className="aspect-square relative mb-4 overflow-hidden bg-[#f2efe9]">
                              <Link href={`/producto/${item.product.slug || item.product.name.toLowerCase().replace(/ /g, "-")}`}
                                className="absolute inset-0 focus-visible:-outline-offset-4">
                                <Image
                                  src={item.product.image_url || "/placeholder.svg"}
                                  alt={item.product.name}
                                  fill
                                  className="object-cover store-product-image"
                                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                                />
                              </Link>
                              <button
                                onClick={() => removeFromWishlist(item.product_id)}
                                className="absolute top-3 right-3 grid size-11 place-items-center bg-white/85 text-black rounded-full hover:bg-white focus-visible:ring-2 focus-visible:ring-black"
                                aria-label={`Quitar ${item.product.name} de favoritos`}
                              >
                                <Heart className="h-4 w-4 fill-black" strokeWidth={1} />
                              </button>
                            </div>
                            <div className="flex justify-between items-start gap-4">
                              <div>
                                <h4 className="font-sans font-normal text-base text-black mb-1 wrap-anywhere">{item.product.name}</h4>
                                <p className="text-sm font-medium text-black">{formatPrice(item.product.price)}</p>
                              </div>
                            </div>
                            <div className="flex gap-2 mt-4">
                              <Button
                                asChild
                                className="flex-1 rounded-none bg-black text-white border border-black hover:bg-white hover:text-black transition-colors duration-300 min-h-11 h-auto px-2 text-sm whitespace-normal font-semibold"
                              >
                                <Link href={`/producto/${item.product.slug ? item.product.slug : item.product.name.toLowerCase().replace(/ /g, "-")}`}>Ver producto</Link>
                              </Button>
                              <Button
                                onClick={() => handleBuySingleViaWhatsApp(item.product)}
                                variant="outline"
                                className="border-black/10 text-black hover:border-black/35 hover:bg-black/5 rounded-none size-11 flex items-center justify-center p-0 shrink-0"
                                aria-label="Comprar por WhatsApp"
                              >
                                <SiWhatsapp className="h-4 w-4 text-black/60 hover:text-black transition-colors" />
                              </Button>
                            </div>
                          </>
                        )}
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </AccountLayout>
  )
}

export default function ProfilePage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-[#f2efe9]">
        <Loader2 className="h-8 w-8 animate-spin text-black/60" strokeWidth={1} />
      </div>
    }>
      <ProfileContent />
    </Suspense>
  )
}
