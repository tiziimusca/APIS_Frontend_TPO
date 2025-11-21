import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { getAllPublications } from '../services/publicationService';

const CACHE_TTL = 5 * 60 * 1000; // 5 minutos

export const fetchPublications = createAsyncThunk(
  'publications/fetchAll',
  async ({ page = 0, size = 10, filters = {} }, { rejectWithValue }) => {
    try {
      const data = await getAllPublications(page, size, filters);
      return {
        publications: data?.content || [],
        totalPages: data?.totalPages || 1,
      };
    } catch (error) {
      return rejectWithValue(error.message || 'No se pudieron cargar las publicaciones');
    }
  }
);

export const fetchFeaturedPublications = createAsyncThunk(
  'publications/fetchFeatured',
  async (_, { rejectWithValue }) => {
    try {
      const data = await getAllPublications(0, 6, {});
      const publications = data?.content || [];
      return publications.slice(0, 3);
    } catch (error) {
      return rejectWithValue(error.message || 'No se pudieron cargar las publicaciones destacadas');
    }
  }
);

const publicationsSlice = createSlice({
  name: 'publications',
  initialState: {
    items: [],
    featured: [],
    status: 'idle', // idle | pending | succeeded | failed
    featuredStatus: 'idle',
    error: null,
    featuredError: null,
    totalPages: 1,
    currentPage: 0,
    lastFetch: 0,
    featuredLastFetch: 0,
  },
  reducers: {
    invalidatePublicationsCache: (state) => {
      state.lastFetch = 0;
    },
    invalidateFeaturedCache: (state) => {
      state.featuredLastFetch = 0;
    },
    clearPublicationsError: (state) => {
      state.error = null;
      state.featuredError = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchPublications.pending, (state) => {
        state.status = 'pending';
        state.error = null;
      })
      .addCase(fetchPublications.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload.publications;
        state.totalPages = action.payload.totalPages;
        state.lastFetch = Date.now();
      })
      .addCase(fetchPublications.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload;
      })
      .addCase(fetchFeaturedPublications.pending, (state) => {
        state.featuredStatus = 'pending';
        state.featuredError = null;
      })
      .addCase(fetchFeaturedPublications.fulfilled, (state, action) => {
        state.featuredStatus = 'succeeded';
        state.featured = action.payload;
        state.featuredLastFetch = Date.now();
      })
      .addCase(fetchFeaturedPublications.rejected, (state, action) => {
        state.featuredStatus = 'failed';
        state.featuredError = action.payload;
      });
  },
});

export const selectPublicationsAreFresh = (state) => {
  if (!state || !state.publications || !state.publications.lastFetch) return false;
  return Date.now() - state.publications.lastFetch < CACHE_TTL;
};

export const selectFeaturedAreFresh = (state) => {
  if (!state || !state.publications || !state.publications.featuredLastFetch) return false;
  return Date.now() - state.publications.featuredLastFetch < CACHE_TTL;
};

export const { invalidatePublicationsCache, invalidateFeaturedCache, clearPublicationsError } = publicationsSlice.actions;
export default publicationsSlice.reducer;
