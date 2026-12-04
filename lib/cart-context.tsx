"use client"

import { createContext, useContext, useState, useEffect, ReactNode } from "react"
import type { Product, CartItem } from "@/lib/types"
import { clampQuantity } from "@/lib/cart-utils"

export interface LastAddedItem {
  product: Product
  quantity: number
  /** Changes on every add, so the same product added twice still triggers the mini-bag */
  at: number
}

interface CartContextType {
  items: CartItem[]
  addToCart: (product: Product, quantity?: number) => void
  lastAdded: LastAddedItem | null
  dismissLastAdded: () => void
  removeFromCart: (productId: string) => void
  updateQuantity: (productId: string, quantity: number) => void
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

  const addToCart = (product: Product, quantity = 1) => {
    const qty = Math.max(1, Math.floor(quantity))
    setItems((currentItems) => {
      const existingItem = currentItems.find((item) => item.product.id === product.id)

      if (existingItem) {
        // Never more than the stock: the extra units are simply not added
        return currentItems.map((item) =>
          item.product.id === product.id
            ? { ...item, product, quantity: Math.max(item.quantity, clampQuantity(product, item.quantity + qty)) }
            : item
        )
      } else {
        return [...currentItems, { product, quantity: Math.max(1, clampQuantity(product, qty)) }]
      }
    })
    setLastAdded({ product, quantity: qty, at: Date.now() })
  }

  const dismissLastAdded = () => setLastAdded(null)

  const removeFromCart = (productId: string) => {
    setItems((currentItems) => currentItems.filter((item) => item.product.id !== productId))
  }

  const updateQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId)
      return
    }

    setItems((currentItems) =>
      currentItems.map((item) =>
        item.product.id === productId
          ? { ...item, quantity: Math.max(1, clampQuantity(item.product, quantity)) }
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

  const total = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0)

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
