import { configureStore } from '@reduxjs/toolkit';
import favoritesReducer from './favoritesSlice.js';
import authorsReducer from './authorsSlice.js';
import productsReducer from './productsSlice.js';
import productDetailReducer from './productDetailSlice.js';

export const store = configureStore({
  reducer: {
    // Agrega tus reducers aquí
    favorites: favoritesReducer,
    authors: authorsReducer,
    products: productsReducer,
    productDetail: productDetailReducer,
  },
});