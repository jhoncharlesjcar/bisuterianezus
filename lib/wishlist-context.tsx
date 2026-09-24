"use client"

import { createContext, useContext, useState, useEffect, useMemo, ReactNode } from "react"
import { createClient } from "@/lib/supabase/client"
import { useAuth } from "@/lib/auth-context"
import type { Product, WishlistItem } from "@/lib/types"

interface WishlistContextType {
  items: WishlistItem[]
  loading: boolean
  addToWishlist: (product: Product) => Promise<void>
  removeFromWishlist: (productId: string) => Promise<void>
  isInWishlist: (productId: string) => boolean
  itemCount: number
}

const WishlistContext = createContext<WishlistContextType | undefined>(undefined)

export function WishlistProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<WishlistItem[]>([])
  const [loading, setLoading] = useState(true)
  const { user } = useAuth()
  const userId = user?.id ?? null
  const supabase = useMemo(() => createClient(), [])

  useEffect(() => {
    if (userId) {
      syncGuestWishlist(userId)
    } else {
      const local = localStorage.getItem("nezus_guest_wishlist")
      if (local) {
        try {
          setItems(JSON.parse(local))
        } catch {
          setItems([])
        }
      } else {
        setItems([])
      }
      setLoading(false)
    }
  }, [userId])

  const syncGuestWishlist = async (userId: string) => {
    setLoading(true)
    const local = localStorage.getItem("nezus_guest_wishlist")
    if (local) {
      try {
        const localItems: WishlistItem[] = JSON.parse(local)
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
          localStorage.removeItem("nezus_guest_wishlist")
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
      setItems([])
    } finally {
      setLoading(false)
    }
  }

  const addToWishlist = async (product: Product) => {
    if (!user) {
      // Guest Mode: Store locally in browser
      const newItem: WishlistItem = {
        id: `guest-${product.id}`,
        user_id: "",
        product_id: product.id,
        created_at: new Date().toISOString(),
        product: product
      }
      const nextItems = [...items, newItem]
      setItems(nextItems)
      localStorage.setItem("nezus_guest_wishlist", JSON.stringify(nextItems))
      return
    }

    const { data, error } = await supabase
      .from("wishlists")
      .insert({
        user_id: user.id,
        product_id: product.id,
      })
      .select("*")
      .single()

    if (!error && data) {
      const newItem: WishlistItem = {
        ...data,
        product: product
      }
      setItems(prev => [...prev, newItem])
    }
  }

  const removeFromWishlist = async (productId: string) => {
    if (!user) {
      // Guest Mode: Remove locally
      const nextItems = items.filter(item => item.product_id !== productId)
      setItems(nextItems)
      localStorage.setItem("nezus_guest_wishlist", JSON.stringify(nextItems))
      return
    }

    await supabase
      .from("wishlists")
      .delete()
      .eq("user_id", user.id)
      .eq("product_id", productId)

    setItems(prev => prev.filter(item => item.product_id !== productId))
  }

  const isInWishlist = (productId: string) => {
    return items.some(item => item.product_id === productId)
  }

  return (
    <WishlistContext.Provider value={{
      items,
      loading,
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
