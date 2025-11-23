// filepath: /home/marceci/uade/apis/APIS_Frontend/marketplace/src/redux/cartSlice.js
import { createSlice } from '@reduxjs/toolkit';
import { loadCartFromStorage, saveCartToStorage } from './cartPersistence';

// Cada item: { productId, publicationId, name, price, discount, finalPrice, image, authorName, quantity, stockAvailable }
// stockAvailable representa el stock original disponible (inventario) para validar incrementos.

const initialState = (() => {
  const stored = loadCartFromStorage();
  return {
    items: stored.items || [],
  };
})();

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
        const finalPrice = discount > 0 && price > 0 && discount < price ? price - discount : price;
        const safeStock = Number(stockAvailable ?? 0);
        const safeQty = Math.min(Number(quantity), safeStock);
        if (safeQty <= 0) return;
        state.items.push({ productId, publicationId, name, price, discount, finalPrice, image, authorName, quantity: safeQty, stockAvailable: safeStock });
      } else {
        // ya existe; incrementar respetando stockAvailable
        const item = state.items[idx];
        const safeStock = Number(item.stockAvailable ?? 0);
        const newQty = Math.min(item.quantity + Number(quantity), safeStock);
        item.quantity = newQty;
      }
      saveCartToStorage(state);
    },
    updateQuantity: (state, action) => {
      const { productId, publicationId, quantity } = action.payload;
      const idx = findIndex(state, productId, publicationId);
      if (idx === -1) return;
      const item = state.items[idx];
      const safeStock = Number(item.stockAvailable ?? 0);
      const q = Math.max(1, Math.min(Number(quantity), safeStock));
      item.quantity = q;
      saveCartToStorage(state);
    },
    removeFromCart: (state, action) => {
      const { productId, publicationId } = action.payload;
      state.items = state.items.filter(i => !(String(i.productId) === String(productId) && String(i.publicationId) === String(publicationId)));
      saveCartToStorage(state);
    },
    clearCart: (state) => {
      state.items = [];
      saveCartToStorage(state);
    },
  }
});

export const { addToCart, updateQuantity, removeFromCart, clearCart } = cartSlice.actions;

// Selectors
export const selectCartItems = state => state.cart.items;
export const selectCartItemByIds = (state, productId, publicationId) => state.cart.items.find(i => String(i.productId) === String(productId) && String(i.publicationId) === String(publicationId));
export const selectCartTotal = state => state.cart.items.reduce((acc, i) => acc + (Number(i.finalPrice) * Number(i.quantity)), 0);
export const selectQuantityInCart = (state, productId, publicationId) => {
  const item = selectCartItemByIds(state, productId, publicationId);
  return item ? Number(item.quantity) : 0;
};

export default cartSlice.reducer;
