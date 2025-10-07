import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { publicationService } from '../services/publicationService';
import { productService } from '../services/productService';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import { ShoppingCart, ArrowLeft, Calendar, Tag } from 'lucide-react';

const ArtworkDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [publication, setPublication] = useState(null);
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const { addToCart } = useCart();
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    loadData();
  }, [id]);

  const loadData = async () => {
    try {
      const pubData = await publicationService.getPublicationById(id);
      setPublication(pubData);

      if (pubData.productId) {
        const prodData = await productService.getProductById(pubData.productId);
        setProduct(prodData);
      }
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getFinalPrice = () => {
    if (!publication) return 0;
    return publication.price * (1 - publication.discount / 100);
  };

  const handleAddToCart = () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    addToCart(publication, quantity);
    alert('Agregado al carrito');
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-800"></div>
      </div>
    );
  }

  if (!publication) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-600">Obra no encontrada</p>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto">
      <button
        onClick={() => navigate('/')}
        className="flex items-center space-x-2 text-gray-600 hover:text-gray-800 mb-6"
      >
        <ArrowLeft className="w-5 h-5" />
        <span>Volver al Marketplace</span>
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="aspect-square bg-gray-200 rounded-2xl overflow-hidden">
          <div className="w-full h-full flex items-center justify-center text-gray-400">
            <span>Imagen no disponible</span>
          </div>
        </div>

        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">{publication.productName}</h1>
            {product && (
              <p className="text-gray-600 mt-2">por {product.authorName}</p>
            )}
          </div>

          <div className="flex items-center space-x-4">
            <span className="bg-gray-100 text-gray-700 px-3 py-1 rounded-full text-sm">
              {publication.publicationType}
            </span>
            {publication.state ? (
              <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm">
                Disponible
              </span>
            ) : (
              <span className="bg-red-100 text-red-700 px-3 py-1 rounded-full text-sm">
                No disponible
              </span>
            )}
          </div>

          {product && (
            <div className="space-y-3 text-gray-700">
              <div className="flex items-center space-x-2">
                <Tag className="w-5 h-5" />
                <span>Categoría: {product.cathegory}</span>
              </div>
              <div className="flex items-center space-x-2">
                <Calendar className="w-5 h-5" />
                <span>Creación: {product.creationDate}</span>
              </div>
              {product.technic && (
                <div>
                  <span className="font-medium">Técnica:</span> {product.technic}
                </div>
              )}
              {product.description && (
                <div>
                  <p className="font-medium mb-2">Descripción:</p>
                  <p className="text-gray-600">{product.description}</p>
                </div>
              )}
            </div>
          )}

          <div className="border-t border-gray-200 pt-6">
            <div className="flex items-baseline space-x-3 mb-4">
              <span className="text-3xl font-bold text-gray-800">
                ${getFinalPrice().toFixed(2)}
              </span>
              {publication.discount > 0 && (
                <>
                  <span className="text-xl text-gray-400 line-through">
                    ${publication.price.toFixed(2)}
                  </span>
                  <span className="bg-red-500 text-white px-3 py-1 rounded-full text-sm">
                    -{publication.discount}%
                  </span>
                </>
              )}
            </div>

            <div className="flex items-center space-x-4 mb-6">
              <label className="text-gray-700 font-medium">Cantidad:</label>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="w-10 h-10 border border-gray-300 rounded-lg hover:bg-gray-100"
                >
                  -
                </button>
                <span className="w-12 text-center font-medium">{quantity}</span>
                <button
                  onClick={() => setQuantity(quantity + 1)}
                  className="w-10 h-10 border border-gray-300 rounded-lg hover:bg-gray-100"
                >
                  +
                </button>
              </div>
            </div>

            <button
              onClick={handleAddToCart}
              disabled={!publication.state}
              className="w-full bg-gray-800 text-white py-4 rounded-lg hover:bg-gray-700 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2 font-medium"
            >
              <ShoppingCart className="w-5 h-5" />
              <span>Agregar al Carrito</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ArtworkDetail;
