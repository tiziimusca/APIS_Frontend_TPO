import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { getInventoriesByUserId, createInventory, updateInventory, deleteInventory } from '../services/inventoryService';

const CACHE_TTL = 5 * 60 * 1000;

export const fetchInventoryByUserId = createAsyncThunk(
  'inventory/fetchInventoryByUserId',
  async (userId, { rejectWithValue }) => {
    try {
      const res = await getInventoriesByUserId(userId);
      return { userId, items: res?.content || res || [] };
    } catch (err) {
      const status = err?.response?.status;
      // Tratar 404 y 403 como "sin inventario" silencioso para evitar romper la UI (por roles como CRITIC)
      if (status === 404 || status === 403) return { userId, items: [] };

      const msg = err?.response?.data?.message || err?.message || 'No se pudo cargar el inventario';
      return rejectWithValue(msg);
    }
  }
);

export const createInventoryThunk = createAsyncThunk(
  'inventory/createInventory',
  async ({ userId, productId, stock }, { rejectWithValue }) => {
    try {
      const res = await createInventory({ userId, productId, stock });
      return { userId, newItem: res };
    } catch (err) {
      return rejectWithValue(
        err?.response?.data?.message || err.message || 'Error al crear inventario'
      );
    }
  }
);

export const updateInventoryThunk = createAsyncThunk(
  'inventory/updateInventory',
  async ({ userId, inventoryId, stock }, { rejectWithValue }) => {
    try {
      await updateInventory(inventoryId, { stock });
      return { userId, inventoryId, stock };
    } catch (err) {
      return rejectWithValue(
        err?.response?.data?.message || err.message || 'Error al actualizar inventario'
      );
    }
  }
);

export const deleteInventoryThunk = createAsyncThunk(
  'inventory/deleteInventory',
  async ({ userId, inventoryId }, { rejectWithValue }) => {
    try {
      await deleteInventory(inventoryId);
      return { userId, inventoryId };
    } catch (err) {
      return rejectWithValue(
        err?.response?.data?.message || err.message || 'Error al eliminar inventario'
      );
    }
  }
);

const inventorySlice = createSlice({
  name: 'inventory',
  initialState: {
    byUser: {},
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

    builder.addCase(createInventoryThunk.fulfilled, (state, action) => {
      const { userId, newItem } = action.payload;
      if (!state.byUser[userId]) {
        state.byUser[userId] = { items: [], lastFetch: 0 };
      }

      state.byUser[userId].items.push(newItem);
      state.byUser[userId].lastFetch = Date.now();
    });

    builder.addCase(updateInventoryThunk.fulfilled, (state, action) => {
      const { userId, inventoryId, stock } = action.payload;
      const entry = state.byUser[userId];
      if (!entry || !entry.items) return;

      const idx = entry.items.findIndex(
        (i) => i.inventoryId === inventoryId || i.id === inventoryId
      );

      if (idx !== -1) {
        entry.items[idx].stock = stock;
      }

      entry.lastFetch = Date.now();
    });

    builder.addCase(deleteInventoryThunk.fulfilled, (state, action) => {
      const { userId, inventoryId } = action.payload;
      const entry = state.byUser[userId];
      if (!entry || !entry.items) return;

      entry.items = entry.items.filter(
        (i) => i.inventoryId !== inventoryId && i.id !== inventoryId
      );

      entry.lastFetch = Date.now();
    });
  },
});

export const selectInventoryIsFresh = (state, userId) => {
  if (!state || !state.inventory || !state.inventory.byUser) return false;
  const entry = state.inventory.byUser[userId];
  if (!entry || !entry.lastFetch) return false;

  return Date.now() - entry.lastFetch < CACHE_TTL;
};

export const { invalidateInventoryCache } = inventorySlice.actions;

export default inventorySlice.reducer;
