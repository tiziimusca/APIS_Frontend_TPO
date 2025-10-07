import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import { purchaseService } from '../services/purchaseService';
import { CreditCard, MapPin, AlertCircle } from 'lucide-react';

const Checkout = () => {
  const navigate = useNavigate();
  const { cartItems, getTotalPrice, clearCart } = useCart();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    mailingAddress: '',
    paymentMethod: 'CREDIT_CARD'
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const purchaseData = {
        buyerId: user.userId,
        totalAmount: getTotalPrice(),
        purchaseState: 'PENDING',
        mailingAddress: formData.mailingAddress,
        date: new Date().toISOString().split('T')[0],
        paymentMethod: formData.paymentMethod,
        purchaseDetailIds: []
      };

      await purchaseService.createPurchase(purchaseData);
      clearCart();
      navigate('/profile?tab=purchases');
    } catch (err) {
      setError(err.response?.data?.message || 'Error al procesar la compra');
    } finally {
      setLoading(false);
    }
  };

  if (cartItems.length === 0) {
    navigate('/cart');
    return null;
  }

  const getFinalPrice = (price, discount) => {
    return price * (1 - discount / 100);
  };

  return (
    <div className="max-w-5xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-800 mb-8">Finalizar Compra</h1>

      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center space-x-2 text-red-700">
          <AlertCircle className="w-5 h-5" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="flex items-center space-x-2 mb-4">
              <MapPin className="w-6 h-6 text-gray-700" />
              <h2 className="text-xl font-bold text-gray-800">Dirección de Envío</h2>
            </div>

            <textarea
              name="mailingAddress"
              value={formData.mailingAddress}
              onChange={handleChange}
              rows="4"
              placeholder="Ingresa tu dirección completa"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-800 focus:border-transparent"
              required
            />
          </div>

          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="flex items-center space-x-2 mb-4">
              <CreditCard className="w-6 h-6 text-gray-700" />
              <h2 className="text-xl font-bold text-gray-800">Método de Pago</h2>
            </div>

            <select
              name="paymentMethod"
              value={formData.paymentMethod}
              onChange={handleChange}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-800 focus:border-transparent"
              required
            >
              <option value="CREDIT_CARD">Tarjeta de Crédito</option>
              <option value="DEBIT_CARD">Tarjeta de Débito</option>
              <option value="PAYPAL">PayPal</option>
              <option value="TRANSFER">Transferencia Bancaria</option>
            </select>
          </div>
        </div>

        <div className="lg:col-span-1">
          <div className="bg-white rounded-xl shadow-md p-6 sticky top-4">
            <h2 className="text-xl font-bold text-gray-800 mb-4">Resumen del Pedido</h2>

            <div className="space-y-3 mb-6 max-h-64 overflow-y-auto">
              {cartItems.map((item) => (
                <div key={item.publicationId} className="flex justify-between text-sm">
                  <div className="flex-1">
                    <p className="font-medium text-gray-800">{item.productName}</p>
                    <p className="text-gray-500">x{item.quantity}</p>
                  </div>
                  <p className="font-medium text-gray-800">
                    ${(getFinalPrice(item.price, item.discount) * item.quantity).toFixed(2)}
                  </p>
                </div>
              ))}
            </div>

            <div className="border-t pt-4 space-y-2 mb-6">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal:</span>
                <span>${getTotalPrice().toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Envío:</span>
                <span>$0.00</span>
              </div>
              <div className="flex justify-between text-lg font-bold text-gray-800">
                <span>Total:</span>
                <span>${getTotalPrice().toFixed(2)}</span>
              </div>
            </div>

            <button
              onClick={handleSubmit}
              disabled={loading || !formData.mailingAddress}
              className="w-full bg-gray-800 text-white py-3 rounded-lg hover:bg-gray-700 transition disabled:opacity-50 disabled:cursor-not-allowed font-medium"
            >
              {loading ? 'Procesando...' : 'Confirmar Compra'}
            </button>

            <p className="text-xs text-gray-500 text-center mt-4">
              Al confirmar, aceptas nuestros términos y condiciones
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
