import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { getInventoriesByUserId } from '../services/inventoryService';

const CACHE_TTL = 5 * 60 * 1000; // 5 minutos

export const fetchInventoryByUserId = createAsyncThunk(
  'inventory/fetchInventoryByUserId',
  async (userId, { rejectWithValue }) => {
    try {
      const res = await getInventoriesByUserId(userId);
      return { userId, items: res?.content || res || [] };
    } catch (err) {
      const status = err?.response?.status;
      if (status === 404) return { userId, items: [] };
      const msg = err?.response?.data?.message || err?.message || 'No se pudo cargar el inventario';
      return rejectWithValue(msg);
    }
  }
);

const inventorySlice = createSlice({
  name: 'inventory',
  initialState: {
    byUser: {}, // { [userId]: { items, lastFetch, status, error } }
  },
  reducers: {
    invalidateInventoryCache: (state, action) => {
      const userId = action.payload;
      if (state.byUser[userId]) {
        state.byUser[userId].lastFetch = 0;
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchInventoryByUserId.pending, (state, action) => {
        const userId = action.meta.arg;
        if (!state.byUser[userId]) state.byUser[userId] = {};
        state.byUser[userId].status = 'pending';
        state.byUser[userId].error = null;
      })
      .addCase(fetchInventoryByUserId.fulfilled, (state, action) => {
        const { userId, items } = action.payload;
        state.byUser[userId] = {
          items,
          lastFetch: Date.now(),
          status: 'succeeded',
          error: null,
        };
      })
      .addCase(fetchInventoryByUserId.rejected, (state, action) => {
        const userId = action.meta.arg;
        if (!state.byUser[userId]) state.byUser[userId] = {};
        state.byUser[userId].status = 'failed';
        state.byUser[userId].error = action.payload;
      });
  },
});

export const selectInventoryIsFresh = (state, userId) => {
  // Defensive: if state or state.inventory or state.inventory.byUser is undefined, return false
  if (!state || !state.inventory || !state.inventory.byUser) return false;
  const entry = state.inventory.byUser[userId];
  if (!entry || !entry.lastFetch) return false;
  return Date.now() - entry.lastFetch < CACHE_TTL;
};

export const { invalidateInventoryCache } = inventorySlice.actions;
export default inventorySlice.reducer;
