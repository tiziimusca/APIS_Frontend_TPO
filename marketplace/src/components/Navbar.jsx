import { Link } from "react-router-dom";
import { ShoppingCart, User, LogOut } from "lucide-react"; // 👈 eliminamos Palette
import { useAuth } from "../contexts/AuthContext";
import { useCart } from "../contexts/CartContext";
import logo from "../assets/logo.png"; // 👈 importa tu logo

const Navbar = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const { getTotalItems } = useCart();

  return (
    <nav className="bg-white border-b border-gray-200 w-full">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2">
            <img
              src={logo}
              alt="ArtMarket logo"
              className="h-[30px] w-auto" // 👈 ajustá el tamaño
            />
            <span> ArtMarket </span>
          </Link>

          {/* Resto del contenido */}
          <div className="flex items-center space-x-6">
            <Link to="/" className="text-gray-600 hover:text-gray-900 transition">
              Marketplace
            </Link>

            {isAuthenticated ? (
              <>
                <Link to="/cart" className="relative text-gray-600 hover:text-gray-900 transition">
                  <ShoppingCart className="w-6 h-6" />
                  {getTotalItems() > 0 && (
                    <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                      {getTotalItems()}
                    </span>
                  )}
                </Link>

                <Link to="/profile" className="text-gray-600 hover:text-gray-900 transition">
                  <User className="w-6 h-6" />
                </Link>

                <button
                  onClick={logout}
                  className="flex items-center space-x-1 text-gray-600 hover:text-gray-900 transition"
                >
                  <LogOut className="w-5 h-5" />
                  <span>Salir</span>
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="text-gray-600 hover:text-gray-900 transition">
                  Iniciar Sesión
                </Link>
                <Link
                  to="/register"
                  className="bg-gray-800 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition"
                >
                  Registrarse
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
