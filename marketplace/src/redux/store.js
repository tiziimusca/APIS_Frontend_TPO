import { configureStore } from '@reduxjs/toolkit';
import favoritesReducer from './favoritesSlice.js';
import authorsReducer from './authorsSlice.js';
import productsReducer from './productsSlice.js';
import productDetailReducer from './productDetailSlice.js';
import authReducer from './authSlice.js';
import userDetailReducer from './userDetailSlice';
import inventoryReducer from './inventorySlice';
import commentsReducer from './commentsSlice';
import recordReducer from './RecordSlice.js';
import purchaseReducer from './purchaseSlice.js';
import publicationsReducer from './publicationsSlice.js';
import filtersReducer from './filtersSlice.js';
import cartReducer from './cartSlice.js';
import checkoutReducer from './checkoutSlice.js';

export const store = configureStore({
  reducer: {
    userDetail: userDetailReducer,
    inventory: inventoryReducer,
    record: recordReducer,
    comments: commentsReducer,
    favorites: favoritesReducer,
    authors: authorsReducer,
    products: productsReducer,
    productDetail: productDetailReducer,
    auth: authReducer,
    purchase: purchaseReducer,
    publications: publicationsReducer,
    filters: filtersReducer,
    cart: cartReducer,
    checkout: checkoutReducer,
  },
});