import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { getFavouritesByUserId, deleteFavourite, createFavourite } from '../services/favouriteService';
import { jwtDecode } from 'jwt-decode';

// Thunk para obtener favoritos
export const fetchFavorites = createAsyncThunk(
  'favorites/fetchAll',
  async (_, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return [];
      const decoded = jwtDecode(token);
      if (!decoded?.userId) return [];
      const data = await getFavouritesByUserId(decoded.userId);
      const items = Array.isArray(data) ? data : data?.content || [];
      return items;
    } catch (err) {
      return rejectWithValue(err.response?.data || err.message);
    }
  }
);

// Thunk para eliminar un favorito
export const removeFavorite = createAsyncThunk(
  'favorites/remove',
  async (favouriteId, { rejectWithValue }) => {
    try {
      await deleteFavourite(favouriteId);
      return favouriteId;
    } catch (err) {
      return rejectWithValue(err.response?.data || err.message);
    }
  }
);

// Thunk para crear un favorito
export const addFavorite = createAsyncThunk(
  'favorites/add',
  async ({ publicationId, userId }, { rejectWithValue }) => {
    try {
      const created = await createFavourite({ publicationId, userId });
      // el backend puede devolver el objeto creado
      return created;
    } catch (err) {
      return rejectWithValue(err.response?.data || err.message);
    }
  }
);

const favoritesSlice = createSlice({
  name: 'favorites',
  initialState: {
    items: [],
    status: 'idle', // idle | pending | succeeded | failed
    error: null,
    removing: {}, // { [id]: 'pending' | 'failed' }
    lastFetch: null, // timestamp del último fetch exitoso
    adding: {}, // track add per publicationId (opcional)
  },
  reducers: {
    invalidateCache: (state) => {
      state.lastFetch = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch
      .addCase(fetchFavorites.pending, (state) => {
        state.status = 'pending';
        state.error = null;
      })
      .addCase(fetchFavorites.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload;
        state.lastFetch = Date.now();
      })
      .addCase(fetchFavorites.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload || 'Error al cargar favoritos';
      })

      // Add favorite
      .addCase(addFavorite.pending, (state, action) => {
        const pubId = action.meta.arg.publicationId;
        state.adding[pubId] = 'pending';
      })
      .addCase(addFavorite.fulfilled, (state, action) => {
        const created = action.payload;
        if (created) {
          state.items.push(created);
        }
        const pubId = (action.payload && (action.payload.publicationId ?? action.payload.publication_id)) || action.meta.arg.publicationId;
        delete state.adding[pubId];
      })
      .addCase(addFavorite.rejected, (state, action) => {
        const pubId = action.meta.arg.publicationId;
        state.adding[pubId] = 'failed';
        state.error = action.payload || 'No se pudo agregar favorito';
      })

      // Remove
      .addCase(removeFavorite.pending, (state, action) => {
        const id = action.meta.arg;
        state.removing[id] = 'pending';
      })
      .addCase(removeFavorite.fulfilled, (state, action) => {
        const id = action.payload;
        state.items = state.items.filter(f => (f.favouriteId ?? f.id) !== id);
        delete state.removing[id];
      })
      .addCase(removeFavorite.rejected, (state, action) => {
        const id = action.meta.arg;
        state.removing[id] = 'failed';
        state.error = action.payload || 'No se pudo eliminar favorito';
      });
  },
});

export const { invalidateCache } = favoritesSlice.actions;

// Selector para verificar si los datos están frescos (menos de 5 minutos)
export const selectFavoritesAreFresh = (state) => {
  const CACHE_TIME = 5 * 60 * 1000; // 5 minutos
  return state.favorites.lastFetch && (Date.now() - state.favorites.lastFetch) < CACHE_TIME;
};

export default favoritesSlice.reducer;