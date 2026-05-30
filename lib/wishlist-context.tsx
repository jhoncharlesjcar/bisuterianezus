"use client"

import { createContext, useContext, useState, useEffect, ReactNode } from "react"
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
  const supabase = createClient()

  useEffect(() => {
    if (user) {
      loadWishlist()
    } else {
      setItems([])
      setLoading(false)
    }
  }, [user])

  const loadWishlist = async () => {
    if (!user) return

    setLoading(true)
    try {
      const { data: entries, error: entriesError } = await supabase
        .from("wishlists")
        .select("*")
        .eq("user_id", user.id)

      if (entriesError) throw entriesError

      if (!entries || entries.length === 0) {
        setItems([])
        return
      }

      const productIds = (entries as any[]).map((e: any) => e.product_id)
      const { data: productsData, error: productsError } = await supabase
        .from("products")
        .select("*")
        .in("id", productIds)

      if (productsError) throw productsError

      const productsList = (productsData as unknown as Product[]) || []

      const combinedItems: WishlistItem[] = (entries as any[]).map((entry: any) => ({
        ...entry,
        product: productsList.find((p: Product) => p.id === entry.product_id) || null
      })).filter((item: any) => item.product !== null) as WishlistItem[]

      setItems(combinedItems)
    } catch (err) {
      console.warn("Notice loading wishlist:", err)
      setItems([])
    } finally {
      setLoading(false)
    }
  }

  const addToWishlist = async (product: Product) => {
    if (!user) return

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
    if (!user) return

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
