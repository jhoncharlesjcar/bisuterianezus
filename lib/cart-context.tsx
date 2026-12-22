"use client"

import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from "react"
import type { Product, CartItem, ProductVariant } from "@/lib/types"
import { isUpcomingPiece } from "@/lib/constants"
import { clampQuantity, maxQuantityFor } from "@/lib/cart-utils"
import { cartLineKey, cartLinePrice, cartLineStock } from "@/lib/variants"

export interface LastAddedItem {
  product: Product
  variant?: ProductVariant | null
  quantity: number
  /** Changes on every add, so the same product added twice still triggers the mini-bag */
  at: number
}

interface CartContextType {
  items: CartItem[]
  /** variant: the chosen option, required for pieces with variants */
  addToCart: (product: Product, quantity?: number, variant?: ProductVariant | null) => void
  lastAdded: LastAddedItem | null
  dismissLastAdded: () => void
  /** lineKey: cartLineKey(item) — the product id for pieces without variants */
  removeFromCart: (lineKey: string) => void
  updateQuantity: (lineKey: string, quantity: number) => void
  clearCart: () => void
  /** Puts back a previous bag (undo after removing or emptying) */
  restoreItems: (items: CartItem[]) => void
  itemCount: number
  total: number
  isInitialized: boolean
}

const CartContext = createContext<CartContextType | undefined>(undefined)

export function CartProvider({ children }: { children: ReactNode }) {
  const [{ items, lastAdded }, setCart] = useState<{ items: CartItem[]; lastAdded: LastAddedItem | null }>({
    items: [], lastAdded: null,
  })
  const [isInitialized, setIsInitialized] = useState(false)

  useEffect(() => {
    const savedCart = localStorage.getItem("nezus-cart")
    if (savedCart) {
      try {
        const saved: CartItem[] = JSON.parse(savedCart)
        setCart({ items: saved.filter(item => item?.product && !isUpcomingPiece(item.product)), lastAdded: null })
      } catch (error) {
        console.error("Failed to load cart from localStorage:", error)
      }
    }
    setIsInitialized(true)
  }, [])

  useEffect(() => {
    if (isInitialized) {
      localStorage.setItem("nezus-cart", JSON.stringify(items))
    }
  }, [items, isInitialized])

  const addToCart = (product: Product, quantity = 1, variant: ProductVariant | null = null) => {
    const line = { product, variant }
    const key = cartLineKey(line)
    const stock = cartLineStock(line)
    const limit = maxQuantityFor(stock)
    const requested = clampQuantity(stock, quantity)
    if (isUpcomingPiece(product) || !requested) return
    const at = Date.now()
    // Update the bag and its confirmation together, counting only the units that fit.
    setCart(current => {
      const existing = current.items.find(item => cartLineKey(item) === key)
      const previous = existing?.quantity ?? 0
      const added = Math.min(requested, limit - previous)
      if (added <= 0) return current
      const updated = { ...line, quantity: previous + added }
      return {
        items: existing ? current.items.map(item => item === existing ? updated : item) : [...current.items, updated],
        lastAdded: { ...line, quantity: added, at },
      }
    })
  }

  const dismissLastAdded = useCallback(() => {
    setCart(current => current.lastAdded ? { ...current, lastAdded: null } : current)
  }, [])

  const removeFromCart = (lineKey: string) => {
    setCart(current => ({ items: current.items.filter(item => cartLineKey(item) !== lineKey), lastAdded: null }))
  }

  const updateQuantity = (lineKey: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(lineKey)
      return
    }

    setCart(current => ({
      lastAdded: null,
      items: current.items.map((item) =>
        cartLineKey(item) === lineKey
          ? { ...item, quantity: Math.max(1, clampQuantity(cartLineStock(item), quantity)) }
          : item
      ),
    }))
  }

  const clearCart = useCallback(() => {
    setCart(current => current.items.length || current.lastAdded ? { items: [], lastAdded: null } : current)
  }, [])

  const restoreItems = (previous: CartItem[]) => {
    setCart({ items: previous.filter(item => !isUpcomingPiece(item.product)), lastAdded: null })
  }

  const itemCount = items.reduce((total, item) => total + item.quantity, 0)

  const total = items.reduce((sum, item) => sum + cartLinePrice(item) * item.quantity, 0)

  return (
    <CartContext.Provider
      value={{
        items,
        addToCart,
        lastAdded,
        dismissLastAdded,
        removeFromCart,
        updateQuantity,
        clearCart,
        restoreItems,
        itemCount,
        total,
        isInitialized,
      }}
    >
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const context = useContext(CartContext)
  if (context === undefined) {
    throw new Error("useCart must be used within a CartProvider")
  }
  return context
}
