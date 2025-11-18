import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import {
  getAllProducts,
  createProduct as createProductAPI,
  getProductsByName,
  getProductsByAuthor,
  getProductsByCathegory,
  getProductsByTechnic,
  getProductsByPictureState,
} from '../services/productService';
import { createImage } from '../services/imageService';

const PAGE_SIZE = 12;

// Thunk para obtener todos los productos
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

// Thunk para buscar productos con filtros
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

      if (Array.isArray(res?.content)) {
        return {
          products: list,
          totalPages: res?.totalPages ?? 1,
          isPagedResponse: true,
          requestedPage: page,
        };
      } else {
        // Respuesta sin paginación
        const allItems = Array.isArray(list) ? list : [];
        const total = allItems.length;
        const totalPagesLocal = Math.max(1, Math.ceil(total / pageSize));
        const safePage = page >= totalPagesLocal ? 0 : page;
        const start = safePage * pageSize;
        const end = start + pageSize;
        const pageItems = allItems.slice(start, end);

        return {
          products: pageItems,
          totalPages: totalPagesLocal,
          isPagedResponse: false,
          requestedPage: safePage,
          allItems, // guardamos todos para paginación local
        };
      }
    } catch (error) {
      return rejectWithValue(error.message || 'No se pudieron buscar los productos');
    }
  }
);

// Thunk para crear producto con imágenes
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

      // Subir imágenes
      const uploadPromises = imageFiles.map(file => createImage(file, productId));
      await Promise.all(uploadPromises);

      return createdProduct;
    } catch (error) {
      return rejectWithValue(error.message || 'Error al crear el producto');
    }
  }
);

const productsSlice = createSlice({
  name: 'products',
  initialState: {
    items: [],
    allItems: [], // para filtros con paginación local
    status: 'idle', // idle | pending | succeeded | failed
    error: null,
    totalPages: 1,
    currentPage: 0,
    saving: false,
    savingError: null,
    lastFetch: null,
    isPagedResponse: true, // indica si el backend pagina o no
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
      // fetchProducts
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
      // searchProducts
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
      })
      .addCase(searchProducts.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload;
      })
      // createProduct
      .addCase(createProduct.pending, (state) => {
        state.saving = true;
        state.savingError = null;
      })
      .addCase(createProduct.fulfilled, (state, action) => {
        state.saving = false;
        // Invalidar caché para forzar refetch
        state.lastFetch = null;
      })
      .addCase(createProduct.rejected, (state, action) => {
        state.saving = false;
        state.savingError = action.payload;
      });
  },
});

export const { clearError, clearSavingError, invalidateCache, setPage } = productsSlice.actions;

// Selector para verificar si los datos están frescos (menos de 5 minutos)
export const selectProductsAreFresh = (state) => {
  const CACHE_TIME = 5 * 60 * 1000; // 5 minutos
  return state.products.lastFetch && (Date.now() - state.products.lastFetch) < CACHE_TIME;
};

export default productsSlice.reducer;
