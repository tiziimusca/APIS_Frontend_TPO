import axios from "axios"
import { getToken } from "../utils/auth"

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:3000"

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
})

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = "eyJhbGciOiJIUzUxMiJ9.eyJzdWIiOiJhZG1pbkBleGFtcGxlLmNvbSIsInVzZXJJZCI6Mywicm9sZSI6IkFETUlOIiwiaWF0IjoxNzU5NTAzMzgyLCJleHAiOjE3NTk1ODk3ODJ9.Eaf_QxlWtnQtqgBzWh2bidw2p-ArM7rn7Ze7Gv2NnJUg92g0Q9gXXLkjT30Sx0g8yz8UzStIYFBEMN6g5GHHHw"
  config.headers.Authorization = `Bearer ${token}`
  if (token) {
  }
  return config
})

// Auth Service
export const authService = {
  login: async (email, password) => {
    const response = await api.post("/api/auth/login", { email, password })
    return response.data
  },
  register: async (userData) => {
    const response = await api.post("/api/auth/register", userData)
    return response.data
  },
  logout: () => {
    // Client-side logout
  },
}

// Artwork Service
export const artworkService = {
  getAll: async (params = {}) => {
    const response = await api.get("/api/products", { params })
    return response.data
  },
  getById: async (id) => {
    const response = await api.get(`/api/products/${id}`)
    return response.data
  },
  search: async (query) => {
    const response = await api.get("/api/products/search", { params: { q: query } })
    return response.data
  },
}

// Artist Service
export const artistService = {
  getById: async (id) => {
    const response = await api.get(`/api/artists/${id}`)
    return response.data
  },
  getArtworks: async (id) => {
    const response = await api.get(`/api/artists/${id}/artworks`)
    return response.data
  },
}

// Cart Service
export const cartService = {
  getCart: async () => {
    const response = await api.get("/api/cart")
    return response.data
  },
  addItem: async (artworkId, quantity = 1) => {
    const response = await api.post("/api/cart/items", { artworkId, quantity })
    return response.data
  },
  removeItem: async (itemId) => {
    const response = await api.delete(`/api/cart/items/${itemId}`)
    return response.data
  },
  updateQuantity: async (itemId, quantity) => {
    const response = await api.put(`/api/cart/items/${itemId}`, { quantity })
    return response.data
  },
  clear: async () => {
    const response = await api.delete("/api/cart")
    return response.data
  },
}

// Order Service
export const orderService = {
  create: async (orderData) => {
    const response = await api.post("/api/orders", orderData)
    return response.data
  },
  getById: async (id) => {
    const response = await api.get(`/api/orders/${id}`)
    return response.data
  },
  getUserOrders: async () => {
    const response = await api.get("/api/orders/user")
    return response.data
  },
}

export default api
