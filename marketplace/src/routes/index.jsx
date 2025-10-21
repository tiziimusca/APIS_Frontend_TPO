import { Routes, Route } from "react-router-dom";
import MainLayout from "../layout/Mainlayout";
//import RequireAuth from "./RequireAuth";

import { Login } from "../pages/Login";
import HomePage from "../pages/Homepage";
import Suport from "../pages/Suport";
import Gallery from "../pages/Gallery";
import ProductDetail from "../pages/ProductDetail";
import PublicationDetail from "../pages/PublicationDetail";
import FavoritesGallery from "../pages/FavoritesGallery";
import AuthorProfile from "../pages/AuthorProfile";
import Landing from "../pages/Landing";

import Inventory from "../pages/Inventory";
import Record from "../pages/Record";
import CartNavigation from "../pages/CartNavigation";
import Cart4 from "../pages/Cart4";
import Profile from "../pages/Profile";
import Dashboard from "../pages/Dashboard";
import { Register } from "../pages/Register";
import MyPublications from "../pages/MyPublications";

const AppRoutes = () => {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        {/* Rutas públicas */}
        <Route path="/login" element={<Login />} />
        <Route path="/" element={<HomePage />} />
        <Route path="/gallery" element={<Gallery />} />
        <Route path="/product/:id" element={<ProductDetail />} />
        <Route path="/publication/:id" element={<PublicationDetail />} />
        <Route path="/authors" element={<AuthorProfile />} />
        <Route path="/landing" element={<Landing />} />
  <Route path="/register" element={<Register />} />
  <Route path="/support" element={<Suport />} />
  <Route path="/suport" element={<Suport />} />
  <Route path="/my-publications" element={<MyPublications />} />


        {/* Rutas privadas */}
        {/* <Route element={<RequireAuth />}> */}
          <Route path="/favorites" element={<FavoritesGallery />} />
          <Route path="/inventory" element={<Inventory />} />
          <Route path="/record" element={<Record />} />
          <Route path="/cart" element={<CartNavigation />} />
          <Route path="/checkout" element={<Cart4 />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/dashboard" element={<Dashboard />} />
        </Route>
    </Routes>
  );
};

export default AppRoutes;
