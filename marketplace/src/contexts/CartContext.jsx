"use client"

import { createContext, useContext, useState, useEffect } from "react"
import { cartService } from "../services/api"
import { useAuth } from "./AuthContext"

const CartContext = createContext(null)

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState({ items: [], total: 0, itemCount: 0 })
  const [loading, setLoading] = useState(false)
  const { isAuthenticated } = useAuth()

  useEffect(() => {
    if (isAuthenticated) {
      loadCart()
    } else {
      const savedCart = localStorage.getItem("cart")
      if (savedCart) {
        setCart(JSON.parse(savedCart))
      }
    }
  }, [isAuthenticated])

  const loadCart = async () => {
    try {
      setLoading(true)
      const data = await cartService.getCart()
      setCart(data)
    } catch (error) {
      console.error("Failed to load cart:", error)
    } finally {
      setLoading(false)
    }
  }

  const addToCart = async (artwork, quantity = 1) => {
    try {
      if (isAuthenticated) {
        const data = await cartService.addItem(artwork.id, quantity)
        setCart(data)
      } else {
        const existingItem = cart.items.find((item) => item.artworkId === artwork.id)

        let newItems
        if (existingItem) {
          newItems = cart.items.map((item) =>
            item.artworkId === artwork.id ? { ...item, quantity: item.quantity + quantity } : item,
          )
        } else {
          newItems = [
            ...cart.items,
            {
              id: Date.now().toString(),
              artworkId: artwork.id,
              artwork,
              quantity,
              price: artwork.price,
            },
          ]
        }

        const newCart = {
          items: newItems,
          total: newItems.reduce((sum, item) => sum + item.price * item.quantity, 0),
          itemCount: newItems.reduce((sum, item) => sum + item.quantity, 0),
        }

        setCart(newCart)
        localStorage.setItem("cart", JSON.stringify(newCart))
      }

      return { success: true }
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.message || "Failed to add to cart",
      }
    }
  }

  const removeFromCart = async (itemId) => {
    try {
      if (isAuthenticated) {
        const data = await cartService.removeItem(itemId)
        setCart(data)
      } else {
        const newItems = cart.items.filter((item) => item.id !== itemId)
        const newCart = {
          items: newItems,
          total: newItems.reduce((sum, item) => sum + item.price * item.quantity, 0),
          itemCount: newItems.reduce((sum, item) => sum + item.quantity, 0),
        }

        setCart(newCart)
        localStorage.setItem("cart", JSON.stringify(newCart))
      }

      return { success: true }
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.message || "Failed to remove from cart",
      }
    }
  }

  const updateQuantity = async (itemId, quantity) => {
    try {
      if (isAuthenticated) {
        const data = await cartService.updateQuantity(itemId, quantity)
        setCart(data)
      } else {
        const newItems = cart.items.map((item) => (item.id === itemId ? { ...item, quantity } : item))
        const newCart = {
          items: newItems,
          total: newItems.reduce((sum, item) => sum + item.price * item.quantity, 0),
          itemCount: newItems.reduce((sum, item) => sum + item.quantity, 0),
        }

        setCart(newCart)
        localStorage.setItem("cart", JSON.stringify(newCart))
      }

      return { success: true }
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.message || "Failed to update quantity",
      }
    }
  }

  const clearCart = () => {
    setCart({ items: [], total: 0, itemCount: 0 })
    localStorage.removeItem("cart")
  }

  const value = {
    cart,
    loading,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
  }

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export const useCart = () => {
  const context = useContext(CartContext)
  if (!context) {
    throw new Error("useCart must be used within CartProvider")
  }
  return context
}
