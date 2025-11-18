import { configureStore } from '@reduxjs/toolkit';
import favoritesReducer from './favoritesSlice.js';
import authorsReducer from './authorsSlice.js';
import productsReducer from './productsSlice.js';
import productDetailReducer from './productDetailSlice.js';
import authReducer from './authSlice.js';
import userDetailReducer from './userDetailSlice';
import inventoryReducer from './inventorySlice';
import commentsReducer from './commentsSlice';

export const store = configureStore({
  reducer: {
    userDetail: userDetailReducer,
    inventory: inventoryReducer,
    comments: commentsReducer,
    favorites: favoritesReducer,
    authors: authorsReducer,
    products: productsReducer,
    productDetail: productDetailReducer,
    auth: authReducer,
  },
});