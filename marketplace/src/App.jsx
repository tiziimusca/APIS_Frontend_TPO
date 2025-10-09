import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { CartProvider } from './contexts/CartContext';
import MainLayout from './layout/MainLayout';
import Login from './pages/Login';
import Register from './pages/Register';
import Marketplace from './pages/Marketplace';
import Profile from './pages/Profile';
import Inventory from './pages/Inventory.jsx';
import Dashboard from './pages/Dashboard.jsx';
import CartNavigation from './pages/CartNavigation.jsx';
import Cart4 from './pages/Cart4.jsx';
import Gallery from './pages/Gallery.jsx';
import PublicationDetail from './pages/PublicationDetail';
import ProductDetail from './pages/ProductDetail.jsx';
import FavoritesGallery from './pages/FavoritesGallery.jsx';
import AuthorProfile from './pages/AuthorProfile.jsx';

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/inventory" element={<Inventory />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/product-detail" element={<ProductDetail />} />
            <Route path="/cart" element={<CartNavigation />} />
            <Route path="/cart4" element={<Cart4 />} />
            <Route path="/gallery" element={<Gallery />} /> 
            <Route path="/publication/:id" element={<PublicationDetail />} />
            <Route path="/favorites" element={<FavoritesGallery />} />
            <Route path="/author-profile" element={<AuthorProfile />} />
            <Route element={<MainLayout />}>
              <Route path="/" element={<Marketplace />} />

              <Route
                path="/profile"
                element={
                    <Profile />
                }
              />
              <Route path="/dashboard" element={<Dashboard />} />
              
            </Route>
          </Routes>
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
