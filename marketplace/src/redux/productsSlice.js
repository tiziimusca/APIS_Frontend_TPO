import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { deleteProduct as deleteProductDetail } from './productDetailSlice';
import {
  getAllProducts,
  createProduct as createProductAPI,
  getProductsByName,
  getProductsByAuthor,
  getProductsByCathegory,
  getProductsByTechnic,
  getProductsByPictureState,
  getProductsByOwnerId,
} from '../services/productService';
import { createImage } from '../services/imageService';
import api from '../services/api';

const PAGE_SIZE = 12;

export const fetchProducts = createAsyncThunk(
  'products/fetchAll',
  async ({ page, pageSize = PAGE_SIZE }, { rejectWithValue }) => {
    try {
      const res = await getAllProducts(page, pageSize);
      const list = res?.content ?? res ?? [];
      const products = Array.isArray(res?.content) ? list : [];
      const totalPages = res?.totalPages ?? 1;
      return { products, totalPages, isPagedResponse: Array.isArray(res?.content) };
    } catch (error) {
      return rejectWithValue(error.message || 'No se pudieron cargar los productos');
    }
  }
);

export const searchProducts = createAsyncThunk(
  'products/search',
  async ({ filterType, filterValue, page, pageSize = PAGE_SIZE }, { rejectWithValue }) => {
    try {
      let res;

      if (filterType === 'all' || !filterValue.trim()) {
        res = await getAllProducts(page, pageSize);
      } else if (filterType === 'name') {
        res = await getProductsByName(filterValue);
      } else if (filterType === 'author') {
        res = await getProductsByAuthor(filterValue);
      } else if (filterType === 'cathegory') {
        res = await getProductsByCathegory(filterValue);
      } else if (filterType === 'technic') {
        res = await getProductsByTechnic(filterValue);
      } else if (filterType === 'pictureState') {
        res = await getProductsByPictureState(filterValue);
      } else {
        res = await getAllProducts(page, pageSize);
      }

      const list = res?.content ?? res ?? [];
      const normalizeList = (items) => items;

      if (Array.isArray(res?.content)) {
        return {
          products: normalizeList(list),
          totalPages: res?.totalPages ?? 1,
          isPagedResponse: true,
          requestedPage: page,
        };
      } else {
        const allItems = Array.isArray(list) ? list : [];
        const total = allItems.length;
        const totalPagesLocal = Math.max(1, Math.ceil(total / pageSize));
        const safePage = page >= totalPagesLocal ? 0 : page;
        const start = safePage * pageSize;
        const end = start + pageSize;
        const pageItems = allItems.slice(start, end);

        return {
          products: normalizeList(pageItems),
          totalPages: totalPagesLocal,
          isPagedResponse: false,
          requestedPage: safePage,
          allItems,
        };
      }
    } catch (error) {
      return rejectWithValue(error.message || 'No se pudieron buscar los productos');
    }
  }
);

export const createProduct = createAsyncThunk(
  'products/create',
  async ({ productData, imageFiles }, { rejectWithValue }) => {
    try {
      const payload = {
        productName: productData.productName,
        description: productData.description,
        cathegory: productData.cathegory,
        technic: productData.technic,
        creationDate: productData.creationDate,
        pictureState: productData.pictureState,
        authorId: Number(productData.authorId),
      };

      const createdProduct = await createProductAPI(payload);
      const productId = createdProduct?.productId || createdProduct?.id;

      if (!productId) {
        throw new Error('No se obtuvo el ID del producto creado');
      }

      const uploadPromises = imageFiles.map(file => createImage(file, productId));
      await Promise.all(uploadPromises);

      return createdProduct;
    } catch (error) {
      return rejectWithValue(error.message || 'Error al crear el producto');
    }
  }
);

const OWNER_CACHE_TTL = 5 * 60 * 1000; // 5 minutos

export const fetchProductsByOwner = createAsyncThunk(
  'products/fetchByOwner',
  async (userId, { rejectWithValue }) => {
    try {
      const res = await getProductsByOwnerId(userId);
      const list = res?.content ?? res ?? [];
      return { userId, items: Array.isArray(list) ? list : [list] };
    } catch (err) {
      return rejectWithValue(err.response?.data || err.message);
    }
  },
  {
    condition: (userId, { getState }) => {
      const entry = getState().products?.byOwner?.[userId];
      if (!entry || !entry.lastFetch) return true;
      const isFresh = Date.now() - entry.lastFetch < OWNER_CACHE_TTL;
      return !isFresh;
    }
  }
);

const productsSlice = createSlice({
  name: 'products',
  initialState: {
    items: [],
    allItems: [],
    status: 'idle', // idle | pending | succeeded | failed
    error: null,
    totalPages: 1,
    currentPage: 0,
    saving: false,
    savingError: null,
    lastFetch: null,
    isPagedResponse: true,
    byOwner: {},
    byName: {},
  },
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearSavingError: (state) => {
      state.savingError = null;
    },
    invalidateCache: (state) => {
      state.lastFetch = null;
    },
    setPage: (state, action) => {
      state.currentPage = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending, (state) => {
        state.status = 'pending';
        state.error = null;
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload.products;
        state.totalPages = action.payload.totalPages;
        state.isPagedResponse = action.payload.isPagedResponse;
        state.lastFetch = Date.now();
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload;
      })
      .addCase(searchProducts.pending, (state) => {
        state.status = 'pending';
        state.error = null;
      })
      .addCase(searchProducts.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload.products;
        state.totalPages = action.payload.totalPages;
        state.isPagedResponse = action.payload.isPagedResponse;
        state.currentPage = action.payload.requestedPage;
        state.allItems = action.payload.allItems || [];
        
        const products = action.payload.products || [];
        if (!state.byName) state.byName = {};
        products.forEach(product => {
          const name = product.productName || product.name;
          if (name) {
            state.byName[name] = {
              data: product,
              lastFetch: Date.now(),
            };
          }
        });
      })
      .addCase(searchProducts.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload;
      })
      .addCase(createProduct.pending, (state) => {
        state.saving = true;
        state.savingError = null;
      })
      .addCase(createProduct.fulfilled, (state, action) => {
        state.saving = false;
        const created = action.payload;
        if (created) {
          const id = created.productId ?? created.id;
          const exists = state.items.some(p => (p.productId ?? p.id) === id);
          if (!exists) {
            state.items = [created, ...state.items];
          }

          if (!state.isPagedResponse) {
            state.allItems = [created, ...(state.allItems || [])];
            const total = state.allItems.length;
            state.totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
          }

          state.lastFetch = Date.now();
        } else {
          state.lastFetch = Date.now();
        }
      })
      .addCase(createProduct.rejected, (state, action) => {
        state.saving = false;
        state.savingError = action.payload;
      })
      .addCase(deleteProductDetail.fulfilled, (state, action) => {
        const deletedId = action.payload;
        if (!deletedId) return;
        const delIdStr = String(deletedId);
        state.items = (state.items || []).filter(p => String(p.productId ?? p.id) !== delIdStr);
        state.allItems = (state.allItems || []).filter(p => String(p.productId ?? p.id) !== delIdStr);
        if (state.byOwner) {
          Object.keys(state.byOwner).forEach(ownerId => {
            const entry = state.byOwner[ownerId];
            if (entry && Array.isArray(entry.items)) {
              entry.items = entry.items.filter(p => String(p.productId ?? p.id) !== delIdStr);
            }
          });
        }
        if (state.byName) {
          Object.keys(state.byName).forEach(nameKey => {
            const entry = state.byName[nameKey];
            if (entry && entry.data) {
              const pid = entry.data.productId ?? entry.data.id;
              if (String(pid) === delIdStr) {
                delete state.byName[nameKey];
              }
            }
          });
        }
      })
      .addCase(fetchProductsByOwner.pending, (state, action) => {
        const userId = action.meta.arg;
        if (!state.byOwner) state.byOwner = {};
        if (!state.byOwner[userId]) state.byOwner[userId] = {};
        state.byOwner[userId].status = 'pending';
        state.byOwner[userId].error = null;
      })
      .addCase(fetchProductsByOwner.fulfilled, (state, action) => {
        const { userId, items } = action.payload;
        if (!state.byOwner) state.byOwner = {};
        state.byOwner[userId] = {
          items: items || [],
          lastFetch: Date.now(),
          status: 'succeeded',
          error: null,
        };
      })
      .addCase(fetchProductsByOwner.rejected, (state, action) => {
        const userId = action.meta.arg;
        if (!state.byOwner) state.byOwner = {};
        if (!state.byOwner[userId]) state.byOwner[userId] = {};
        state.byOwner[userId].status = 'failed';
        state.byOwner[userId].error = action.payload || action.error?.message;
      });
  },
});

export const { clearError, clearSavingError, invalidateCache, setPage } = productsSlice.actions;

export const selectProductsAreFresh = (state) => {
  const CACHE_TIME = 5 * 60 * 1000; // 5 minutos
  return !!state.products?.lastFetch && (Date.now() - state.products.lastFetch) < CACHE_TIME;
};

export const selectProductByName = (state, productName) => {
  return state.products?.byName?.[productName]?.data || null;
};

export const selectProductByNameIsFresh = (state, productName) => {
  const CACHE_TIME = 5 * 60 * 1000; // 5 minutos
  const entry = state.products?.byName?.[productName];
  if (!entry || !entry.lastFetch) return false;
  return (Date.now() - entry.lastFetch) < CACHE_TIME;
};

export default productsSlice.reducer;
