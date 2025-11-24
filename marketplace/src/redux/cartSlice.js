// filepath: /home/marceci/uade/apis/APIS_Frontend/marketplace/src/redux/cartSlice.js
import { createSlice } from '@reduxjs/toolkit';
// Eliminado uso de localStorage (cartPersistence)

// Estado inicial vacío (persistencia será manejada por redux-persist en store)
const initialState = {
  items: [],
};

const findIndex = (state, productId, publicationId) => state.items.findIndex(i => String(i.productId) === String(productId) && String(i.publicationId) === String(publicationId));

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addToCart: (state, action) => {
      const { productId, publicationId, name, price, discount = 0, image, authorName, quantity = 1, stockAvailable } = action.payload;
      if (!productId || !publicationId) return;
      const idx = findIndex(state, productId, publicationId);
      if (idx === -1) {
        // discount es porcentaje (ej: 10 = 10%)
        const discountAmount = (discount >= 1 && price > 0) ? (price * discount / 100) : 0;
        const finalPrice = price - discountAmount;
        const safeStock = Number(stockAvailable ?? 0);
        const safeQty = Math.min(Number(quantity), safeStock);
        if (safeQty <= 0) return;
        state.items.push({ productId, publicationId, name, price, discount, finalPrice, image, authorName, quantity: safeQty, stockAvailable: safeStock });
      } else {
        const item = state.items[idx];
        const safeStock = Number(item.stockAvailable ?? 0);
        const newQty = Math.min(item.quantity + Number(quantity), safeStock);
        item.quantity = newQty;
      }
    },
    updateQuantity: (state, action) => {
      const { productId, publicationId, quantity } = action.payload;
      const idx = findIndex(state, productId, publicationId);
      if (idx === -1) return;
      const item = state.items[idx];
      const safeStock = Number(item.stockAvailable ?? 0);
      const q = Math.max(1, Math.min(Number(quantity), safeStock));
      item.quantity = q;
    },
    removeFromCart: (state, action) => {
      const { productId, publicationId } = action.payload;
      state.items = state.items.filter(i => !(String(i.productId) === String(productId) && String(i.publicationId) === String(publicationId)));
    },
    clearCart: (state) => {
      state.items = [];
    },
  }
});

export const { addToCart, updateQuantity, removeFromCart, clearCart } = cartSlice.actions;
export const selectCartItems = state => state.cart.items;
export const selectCartItemByIds = (state, productId, publicationId) => state.cart.items.find(i => String(i.productId) === String(productId) && String(i.publicationId) === String(publicationId));
export const selectCartTotal = state => state.cart.items.reduce((acc, i) => acc + (Number(i.finalPrice) * Number(i.quantity)), 0);
export const selectQuantityInCart = (state, productId, publicationId) => {
  const item = selectCartItemByIds(state, productId, publicationId);
  return item ? Number(item.quantity) : 0;
};

export default cartSlice.reducer;
