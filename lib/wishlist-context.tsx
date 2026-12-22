"use client"

import { createContext, useContext, useState, useEffect, useEffectEvent, useMemo, ReactNode } from "react"
import { isUpcomingPiece } from "@/lib/constants"
import { createClient } from "@/lib/supabase/client"
import { useAuth } from "@/lib/auth-context"
import { toast } from "@/hooks/use-toast"
import type { Product, WishlistItem } from "@/lib/types"

interface WishlistContextType {
  items: WishlistItem[]
  loading: boolean
  loadError: boolean
  retryLoad: () => Promise<void>
  addToWishlist: (product: Product) => Promise<boolean>
  removeFromWishlist: (productId: string) => Promise<boolean>
  isInWishlist: (productId: string) => boolean
  itemCount: number
}

const GUEST_KEY = "nezus_guest_wishlist"

async function updateFavorites(change: () => Promise<void>) {
  try {
    await change()
    return true
  } catch {
    toast({ title: "No se pudieron actualizar tus favoritos. Inténtalo de nuevo.", variant: "destructive" })
    return false
  }
}

const WishlistContext = createContext<WishlistContextType | undefined>(undefined)

export function WishlistProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<WishlistItem[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState(false)
  const { user } = useAuth()
  const userId = user?.id ?? null
  const supabase = useMemo(() => createClient(), [])

  /** Guest favorites live in this browser; prices, stock and archived pieces are refreshed */
  const loadGuestWishlist = async () => {
    setLoadError(false)
    let local: WishlistItem[] = []
    let snapshot: string | null = null
    try {
      snapshot = localStorage.getItem(GUEST_KEY)
      const parsed = JSON.parse(snapshot || "[]")
      if (Array.isArray(parsed)) local = parsed.filter((i) => i && typeof i.product_id === "string" && !isUpcomingPiece({ id: i.product_id }))
    } catch {
      local = []
    }
    setItems(local)
    setLoading(false)
    if (local.length === 0) return
    const { data } = await supabase
      .from("products")
      .select("*")
      .in("id", local.map((i) => i.product_id))
    if (!data) return
    const fresh = local
      .filter((i) => data.some((p) => p.id === i.product_id))
      .map((i) => ({ ...i, product: data.find((p) => p.id === i.product_id) as Product }))
    // A click during the price refresh may already have changed the list.
    try {
      if (localStorage.getItem(GUEST_KEY) !== snapshot) return
      localStorage.setItem(GUEST_KEY, JSON.stringify(fresh))
    } catch {
      // Refreshed prices can still be displayed when storage is read-only.
    }
    setItems(current => current === local ? fresh : current)
  }

  const syncGuestWishlist = async (userId: string) => {
    setLoading(true)
    const local = localStorage.getItem(GUEST_KEY)
    if (local) {
      try {
        const localItems = (JSON.parse(local) as WishlistItem[]).filter(item => !isUpcomingPiece({ id: item.product_id }))
        if (localItems.length > 0) {
          // Sync guest items using upsert to avoid duplicate errors on unique constraint (user_id, product_id)
          const insertPromises = localItems.map(item => 
            supabase
              .from("wishlists")
              .upsert({
                user_id: userId,
                product_id: item.product_id,
              }, { onConflict: "user_id,product_id" })
          )
          await Promise.all(insertPromises)
          localStorage.removeItem(GUEST_KEY)
        }
      } catch (e) {
        console.error("Failed to sync guest wishlist:", e)
      }
    }
    await loadWishlist()
  }

  const loadWishlist = async () => {
    if (!user) return

    setLoading(true)
    setLoadError(false)
    try {
      // Single query with JOIN instead of N+1
      const { data: entries, error: entriesError } = await supabase
        .from("wishlists")
        .select("*, product:products(*)")
        .eq("user_id", user.id)

      if (entriesError) throw entriesError

      if (!entries || entries.length === 0) {
        setItems([])
        return
      }

      const combinedItems: WishlistItem[] = (entries as any[])
        .filter((entry: any) => entry.product !== null)
        .map((entry: any) => ({
          ...entry,
          product: entry.product
        })) as WishlistItem[]

      setItems(combinedItems)
    } catch (err) {
      console.warn("Notice loading wishlist:", err)
      setLoadError(true)
      setItems([])
    } finally {
      setLoading(false)
    }
  }

  const refreshForAccount = useEffectEvent((id: string | null) =>
    id ? syncGuestWishlist(id) : loadGuestWishlist()
  )

  useEffect(() => {
    void refreshForAccount(userId)
  }, [userId])

  const addToWishlist = (product: Product) => updateFavorites(async () => {
    if (!user) {
      // Guest Mode: Store locally in browser
      const newItem: WishlistItem = {
        id: `guest-${product.id}`,
        user_id: "",
        product_id: product.id,
        created_at: new Date().toISOString(),
        product: product
      }
      if (items.some((i) => i.product_id === product.id)) return
      const nextItems = [...items, newItem]
      localStorage.setItem(GUEST_KEY, JSON.stringify(nextItems))
      setItems(nextItems)
      return
    }

    if (items.some((i) => i.product_id === product.id)) return
    const { data, error } = await supabase
      .from("wishlists")
      .insert({
        user_id: user.id,
        product_id: product.id,
      })
      .select("*")
      .single()

    if (error || !data) throw error ?? new Error("Missing wishlist item")
    setItems(prev => [...prev, { ...data, product }])
  })

  const removeFromWishlist = (productId: string) => updateFavorites(async () => {
    if (!user) {
      // Guest Mode: Remove locally
      const nextItems = items.filter(item => item.product_id !== productId)
      localStorage.setItem(GUEST_KEY, JSON.stringify(nextItems))
      setItems(nextItems)
      return
    }

    const { error } = await supabase
      .from("wishlists")
      .delete()
      .eq("user_id", user.id)
      .eq("product_id", productId)

    if (error) throw error
    setItems(prev => prev.filter(item => item.product_id !== productId))
  })

  const isInWishlist = (productId: string) => {
    return items.some(item => item.product_id === productId)
  }

  return (
    <WishlistContext.Provider value={{
      items,
      loading,
      loadError,
      retryLoad: loadWishlist,
      addToWishlist,
      removeFromWishlist,
      isInWishlist,
      itemCount: items.length,
    }}>
      {children}
    </WishlistContext.Provider>
  )
}

export function useWishlist() {
  const context = useContext(WishlistContext)
  if (context === undefined) {
    throw new Error("useWishlist must be used within a WishlistProvider")
  }
  return context
}
