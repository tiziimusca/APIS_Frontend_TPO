import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { CartProvider } from './contexts/CartContext';
import MainLayout from './layout/MainLayout';
import Login from './pages/Login';
import Register from './pages/Register';
import Marketplace from './pages/Marketplace';
import Profile from './pages/Profile';
import Inventory from './pages/inventory.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Record from './pages/Record.jsx';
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
            <Route path="/record" element={<Record />} />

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
