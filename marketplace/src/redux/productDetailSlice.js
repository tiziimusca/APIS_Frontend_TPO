import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { getProductById, updateProduct as updateProductAPI, deleteProduct as deleteProductAPI } from '../services/productService';

// Thunk para obtener producto por ID
export const fetchProductById = createAsyncThunk(
  'productDetail/fetchById',
  async (productId, { rejectWithValue }) => {
    try {
      const data = await getProductById(productId);
      return data;
    } catch (error) {
      return rejectWithValue(error.message || 'No se pudo cargar el producto');
    }
  }
);

// Thunk para actualizar producto
export const updateProduct = createAsyncThunk(
  'productDetail/update',
  async ({ productId, productData }, { rejectWithValue }) => {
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
      await updateProductAPI(productId, payload);
      const updatedProduct = await getProductById(productId);
      return updatedProduct;
    } catch (error) {
      return rejectWithValue(error.message || 'Error al actualizar el producto');
    }
  }
);

// Thunk para eliminar producto
export const deleteProduct = createAsyncThunk(
  'productDetail/delete',
  async (productId, { rejectWithValue }) => {
    try {
      await deleteProductAPI(productId);
      return productId;
    } catch (error) {
      return rejectWithValue(error.message || 'No se pudo eliminar el producto');
    }
  }
);

const productDetailSlice = createSlice({
  name: 'productDetail',
  initialState: {
    product: null,
    status: 'idle', // idle | pending | succeeded | failed
    error: null,
    saving: false,
    savingError: null,
    deleting: false,
    deleteError: null,
    cache: {}, // { [productId]: { data, lastFetch } }
  },
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearSavingError: (state) => {
      state.savingError = null;
    },
    clearDeleteError: (state) => {
      state.deleteError = null;
    },
    resetProduct: (state) => {
      state.product = null;
      state.status = 'idle';
      state.error = null;
    },
    setFromCache: (state, action) => {
      const id = String(action.payload);
      const entry = state.cache[id];
      if (entry && entry.data) {
        state.product = entry.data;
        state.status = 'succeeded';
        state.error = null;
      }
    },
    invalidateCache: (state, action) => {
      const id = String(action.payload);
      if (state.cache[id]) delete state.cache[id];
    },
  },
  extraReducers: (builder) => {
    builder
      // fetchProductById
      .addCase(fetchProductById.pending, (state) => {
        state.status = 'pending';
        state.error = null;
      })
      .addCase(fetchProductById.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.product = action.payload;
        const id = String(action.meta.arg);
        state.cache[id] = { data: action.payload, lastFetch: Date.now() };
      })
      .addCase(fetchProductById.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload;
      })
      // updateProduct
      .addCase(updateProduct.pending, (state) => {
        state.saving = true;
        state.savingError = null;
      })
      .addCase(updateProduct.fulfilled, (state, action) => {
        state.saving = false;
        state.product = action.payload;
        const id = String(action.meta.arg.productId);
        state.cache[id] = { data: action.payload, lastFetch: Date.now() };
      })
      .addCase(updateProduct.rejected, (state, action) => {
        state.saving = false;
        state.savingError = action.payload;
      })
      // deleteProduct
      .addCase(deleteProduct.pending, (state) => {
        state.deleting = true;
        state.deleteError = null;
      })
      .addCase(deleteProduct.fulfilled, (state) => {
        state.deleting = false;
        state.product = null;
      })
      .addCase(deleteProduct.rejected, (state, action) => {
        state.deleting = false;
        state.deleteError = action.payload;
      });
  },
});

export const { clearError, clearSavingError, clearDeleteError, resetProduct, setFromCache, invalidateCache } = productDetailSlice.actions;

// Selectores de caché
export const selectProductIsFresh = (state, productId) => {
  const CACHE_TIME = 5 * 60 * 1000; // 5 minutos
  const id = String(productId);
  const entry = state.productDetail.cache[id];
  return !!(entry && entry.lastFetch && (Date.now() - entry.lastFetch) < CACHE_TIME);
};

export const selectCachedProductById = (state, productId) => {
  const id = String(productId);
  return state.productDetail.cache[id]?.data || null;
};
export default productDetailSlice.reducer;
