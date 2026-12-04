"use client"

import { createContext, useContext, useState, useEffect, ReactNode } from "react"
import type { Product, CartItem, ProductVariant } from "@/lib/types"
import { clampQuantity } from "@/lib/cart-utils"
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
  const [items, setItems] = useState<CartItem[]>([])
  const [isInitialized, setIsInitialized] = useState(false)
  const [lastAdded, setLastAdded] = useState<LastAddedItem | null>(null)

  useEffect(() => {
    const savedCart = localStorage.getItem("nezus-cart")
    if (savedCart) {
      try {
        setItems(JSON.parse(savedCart))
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
    const qty = Math.max(1, Math.floor(quantity))
    const line: CartItem = { product, variant, quantity: qty }
    const key = cartLineKey(line)
    const stock = cartLineStock(line)
    setItems((currentItems) => {
      const existingItem = currentItems.find((item) => cartLineKey(item) === key)

      if (existingItem) {
        // Never more than the stock: the extra units are simply not added
        return currentItems.map((item) =>
          cartLineKey(item) === key
            ? { ...item, product, variant, quantity: Math.max(item.quantity, clampQuantity(stock, item.quantity + qty)) }
            : item
        )
      } else {
        return [...currentItems, { ...line, quantity: Math.max(1, clampQuantity(stock, qty)) }]
      }
    })
    setLastAdded({ product, variant, quantity: qty, at: Date.now() })
  }

  const dismissLastAdded = () => setLastAdded(null)

  const removeFromCart = (lineKey: string) => {
    setItems((currentItems) => currentItems.filter((item) => cartLineKey(item) !== lineKey))
  }

  const updateQuantity = (lineKey: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(lineKey)
      return
    }

    setItems((currentItems) =>
      currentItems.map((item) =>
        cartLineKey(item) === lineKey
          ? { ...item, quantity: Math.max(1, clampQuantity(cartLineStock(item), quantity)) }
          : item
      )
    )
  }

  const clearCart = () => {
    setItems([])
  }

  const restoreItems = (previous: CartItem[]) => {
    setItems(previous)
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
