import { configureStore, combineReducers } from '@reduxjs/toolkit';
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

// redux-persist setup
import { persistStore, persistReducer } from 'redux-persist';
import storage from 'redux-persist/lib/storage'; // default: localStorage para web

const cartPersistConfig = {
  key: 'cart',
  storage,
  whitelist: ['items'],
};

const authPersistConfig = {
  key: 'auth',
  storage,
  whitelist: ['token', 'user'], // ajustar según contenido de authSlice
};

const rootReducer = combineReducers({
  userDetail: userDetailReducer,
  inventory: inventoryReducer,
  record: recordReducer,
  comments: commentsReducer,
  favorites: favoritesReducer,
  authors: authorsReducer,
  products: productsReducer,
  productDetail: productDetailReducer,
  auth: persistReducer(authPersistConfig, authReducer),
  purchase: purchaseReducer,
  publications: publicationsReducer,
  filters: filtersReducer,
  cart: persistReducer(cartPersistConfig, cartReducer),
  checkout: checkoutReducer,
});

export const store = configureStore({
  reducer: rootReducer,
  middleware: (getDefault) => getDefault({
    serializableCheck: false, // evitar warnings por redux-persist
  }),
});

export const persistor = persistStore(store);