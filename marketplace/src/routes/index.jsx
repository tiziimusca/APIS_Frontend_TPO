import { Routes, Route, Navigate } from "react-router-dom"
import { MarketplacePage } from "../pages/MarketplacePage"
import { LoginPage } from "../pages/LoginPage"
import { RegisterPage } from "../pages/RegisterPage"
import { CartPage } from "../pages/CartPage"
import { ProfilePage } from "../pages/ProfilePage"
import { ArtworkDetailPage } from "../pages/ArtworkDetailPage"
import { ArtistProfilePage } from "../pages/ArtistProfilePage"
import { CheckoutPage } from "../pages/CheckoutPage"
import { ProtectedRoute } from "../components/ProtectedRoute"

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/marketplace" replace />} />
      <Route path="/marketplace" element={<MarketplacePage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/artwork/:id" element={<ArtworkDetailPage />} />
      <Route path="/artist/:id" element={<ArtistProfilePage />} />
      <Route
        path="/cart"
        element={
          <ProtectedRoute>
            <CartPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <ProfilePage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/checkout"
        element={
          <ProtectedRoute>
            <CheckoutPage />
          </ProtectedRoute>
        }
      />
    </Routes>
  )
}
