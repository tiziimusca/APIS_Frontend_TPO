import { createSlice, createAsyncThunk, createSelector } from '@reduxjs/toolkit';
import {
  getAllPublications,
  getPublicationById,
  getPublicationsByOwnerId,
  createPublication as createPublicationAPI,
  updatePublication as updatePublicationAPI,
  deletePublication as deletePublicationAPI,
} from '../services/publicationService';

const CACHE_TTL = 5 * 60 * 1000; // 5 minutos
const OWNER_CACHE_TTL = CACHE_TTL;

export const fetchPublications = createAsyncThunk(
  'publications/fetchAll',
  async ({ page = 0, size = 10, filters = {} }, { rejectWithValue }) => {
    try {
      const data = await getAllPublications(page, size, filters);
      return {
        publications: data?.content || [],
        totalPages: data?.totalPages || 1,
        requestedPage: page,
        requestedFilters: filters,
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

export const fetchPublicationsByOwner = createAsyncThunk(
  'publications/fetchByOwner',
  async (ownerId, { rejectWithValue }) => {
    try {
      const res = await getPublicationsByOwnerId(ownerId);
      const list = Array.isArray(res?.content) ? res.content : (Array.isArray(res) ? res : [res]);
      return { ownerId, items: list.filter(Boolean) };
    } catch (error) {
      return rejectWithValue(error.message || 'No se pudieron cargar las publicaciones del usuario');
    }
  },
  {
    condition: (ownerId, { getState }) => {
      const state = getState();
      const entry = state.publications?.byOwner?.[ownerId];
      if (!entry || !entry.lastFetch) return true;
      const fresh = Date.now() - entry.lastFetch < OWNER_CACHE_TTL;
      return !fresh;
    }
  }
);

export const createPublication = createAsyncThunk(
  'publications/create',
  async ({ data, ownerId }, { rejectWithValue }) => {
    try {
      const created = await createPublicationAPI(data);
      return { ownerId, publication: created };
    } catch (error) {
      return rejectWithValue(error.message || 'Error al crear publicación');
    }
  }
);

export const updatePublication = createAsyncThunk(
  'publications/update',
  async ({ id, data, ownerId }, { rejectWithValue }) => {
    try {
      const updated = await updatePublicationAPI(id, data);
      return { ownerId, id, publication: updated };
    } catch (error) {
      return rejectWithValue(error.message || 'Error al actualizar publicación');
    }
  }
);

export const deletePublication = createAsyncThunk(
  'publications/delete',
  async ({ id, ownerId }, { rejectWithValue }) => {
    try {
      await deletePublicationAPI(id);
      return { ownerId, id };
    } catch (error) {
      return rejectWithValue(error.message || 'Error al eliminar publicación');
    }
  }
);

export const fetchPublicationById = createAsyncThunk(
  'publications/fetchById',
  async (id, { rejectWithValue }) => {
    try {
      const data = await getPublicationById(id);
      return { id, data };
    } catch (error) {
      return rejectWithValue(error.message || 'No se pudo obtener la publicación');
    }
  },
  {
    condition: (id, { getState }) => {
      const entry = getState().publications?.byId?.[id];
      if (!entry || !entry.lastFetch) return true;
      const fresh = Date.now() - entry.lastFetch < CACHE_TTL;
      return !fresh;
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
    cache: {},
    byOwner: {},
    saving: false,
    savingError: null,
    byId: {},
    current: null,
  },
  reducers: {
    invalidatePublicationsCache: (state) => {
      state.lastFetch = 0;
      state.cache = {};
    },
    loadCachedPublications: (state, action) => {
      const { items = [], totalPages = 1, page = 0, filters = {}, lastFetch = Date.now() } = action.payload || {};
      state.items = items;
      state.totalPages = totalPages;
      state.currentPage = page;
      state.lastFilters = filters;
      state.lastFetch = lastFetch;
    },
    invalidateFeaturedCache: (state) => {
      state.featuredLastFetch = 0;
    },
    clearPublicationsError: (state) => {
      state.error = null;
      state.featuredError = null;
    },
    invalidateOwnerCache: (state, action) => {
      const ownerId = action.payload;
      if (state.byOwner[ownerId]) state.byOwner[ownerId].lastFetch = 0;
    },
    clearOwnerError: (state, action) => {
      const ownerId = action.payload;
      if (ownerId && state.byOwner[ownerId]) state.byOwner[ownerId].error = null;
      state.savingError = null;
    },
    invalidatePublicationById: (state, action) => {
      const id = action.payload;
      if (state.byId[id]) state.byId[id].lastFetch = 0;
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
        state.currentPage = action.payload.requestedPage ?? 0;
        state.lastFilters = action.payload.requestedFilters || {};
        state.lastFetch = Date.now();

        try {
          const key = JSON.stringify({ page: action.payload.requestedPage ?? 0, filters: normalizeFilters(action.payload.requestedFilters || {}) });
          state.cache[key] = {
            items: action.payload.publications,
            totalPages: action.payload.totalPages,
            lastFetch: Date.now(),
          };
        } catch (e) {
        }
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

    builder
      .addCase(fetchPublicationsByOwner.pending, (state, action) => {
        const ownerId = action.meta.arg;
        if (!state.byOwner[ownerId]) state.byOwner[ownerId] = { items: [], status: 'idle', error: null, lastFetch: 0 };
        state.byOwner[ownerId].status = 'pending';
        state.byOwner[ownerId].error = null;
      })
      .addCase(fetchPublicationsByOwner.fulfilled, (state, action) => {
        const { ownerId, items } = action.payload;
        state.byOwner[ownerId] = {
          items: items || [],
          status: 'succeeded',
          error: null,
          lastFetch: Date.now(),
        };
      })
      .addCase(fetchPublicationsByOwner.rejected, (state, action) => {
        const ownerId = action.meta.arg;
        if (!state.byOwner[ownerId]) state.byOwner[ownerId] = { items: [], status: 'idle', error: null, lastFetch: 0 };
        state.byOwner[ownerId].status = 'failed';
        state.byOwner[ownerId].error = action.payload || action.error?.message;
      })
      .addCase(createPublication.pending, (state) => {
        state.saving = true;
        state.savingError = null;
      })
      .addCase(createPublication.fulfilled, (state, action) => {
        state.saving = false;
        const { ownerId, publication } = action.payload;
        if (!state.byOwner[ownerId]) state.byOwner[ownerId] = { items: [], status: 'succeeded', error: null, lastFetch: 0 };
        state.byOwner[ownerId].items.unshift(publication);
        state.byOwner[ownerId].lastFetch = Date.now();
        state.items.unshift(publication);
        try {
          const keys = Object.keys(state.cache || {});
          for (const k of keys) {
            const parsed = JSON.parse(k);
            if (parsed.page !== 0) continue;
            const entry = state.cache[k];
            if (!entry) continue;
            const f = parsed.filters || {};
            const typeOk = !f.publicationType || f.publicationType.length === 0 || f.publicationType.includes(publication.publicationType);
            const discountOk = !f.hasDiscount || (Number(publication.discount || 0) > 0);
            const priceOk = (Number(publication.price) >= (f.minPrice || 0)) && (Number(publication.price) <= (f.maxPrice || 10000));
            const queryOk = !f.query || (String(publication.productName || '').toLowerCase().includes(f.query.toLowerCase()) || String(publication.authorName || '').toLowerCase().includes(f.query.toLowerCase()));
            if (typeOk && discountOk && priceOk && queryOk) {
              entry.items.unshift(publication);
              entry.lastFetch = Date.now();
            }
          }
        } catch {}
        state.lastFetch = Date.now();
      })
      .addCase(createPublication.rejected, (state, action) => {
        state.saving = false;
        state.savingError = action.payload || action.error?.message;
      })
      .addCase(updatePublication.pending, (state) => {
        state.saving = true;
        state.savingError = null;
      })
      .addCase(updatePublication.fulfilled, (state, action) => {
        state.saving = false;
        const { ownerId, id, publication } = action.payload;
        
        const entry = state.byOwner[ownerId];
        if (entry) {
          const idx = entry.items.findIndex(p => (p.id || p.publicationId) === id);
          if (idx >= 0) entry.items[idx] = publication;
          entry.lastFetch = Date.now();
        }
        
        if (state.byId[id]) {
          state.byId[id].data = publication;
          state.byId[id].lastFetch = Date.now();
        }
        
        if (state.current && (state.current.id || state.current.publicationId) === id) {
          state.current = publication;
        }
        const gIdx = state.items.findIndex(p => (p.publicationId || p.id) === id);
        if (gIdx >= 0) state.items[gIdx] = publication;
        try {
          for (const k of Object.keys(state.cache || {})) {
            const entry = state.cache[k];
            if (!entry) continue;
            const ci = entry.items.findIndex(p => (p.publicationId || p.id) === id);
            if (ci >= 0) entry.items[ci] = publication;
          }
        } catch {}
        state.lastFetch = Date.now();
      })
      .addCase(updatePublication.rejected, (state, action) => {
        state.saving = false;
        state.savingError = action.payload || action.error?.message;
      })
      .addCase(deletePublication.pending, (state) => {
        state.saving = true;
        state.savingError = null;
      })
      .addCase(deletePublication.fulfilled, (state, action) => {
        state.saving = false;
        const { ownerId, id } = action.payload;
        const entry = state.byOwner[ownerId];
        if (entry) {
          entry.items = entry.items.filter(p => (p.id || p.publicationId) !== id);
          entry.lastFetch = Date.now();
        }
        state.items = state.items.filter(p => (p.publicationId || p.id) !== id);
        try {
          for (const k of Object.keys(state.cache || {})) {
            const entryC = state.cache[k];
            if (!entryC) continue;
            entryC.items = entryC.items.filter(p => (p.publicationId || p.id) !== id);
          }
        } catch {}
        state.lastFetch = Date.now();
      })
      .addCase(deletePublication.rejected, (state, action) => {
        state.saving = false;
        state.savingError = action.payload || action.error?.message;
      });

    builder
      .addCase(fetchPublicationById.pending, (state, action) => {
        const id = action.meta.arg;
        if (!state.byId[id]) state.byId[id] = { data: null, status: 'idle', error: null, lastFetch: 0 };
        state.byId[id].status = 'pending';
        state.byId[id].error = null;
      })
      .addCase(fetchPublicationById.fulfilled, (state, action) => {
        const { id, data } = action.payload;
        state.byId[id] = { data, status: 'succeeded', error: null, lastFetch: Date.now() };
        state.current = data;
      })
      .addCase(fetchPublicationById.rejected, (state, action) => {
        const id = action.meta.arg;
        if (!state.byId[id]) state.byId[id] = { data: null, status: 'idle', error: null, lastFetch: 0 };
        state.byId[id].status = 'failed';
        state.byId[id].error = action.payload || action.error?.message;
      });
  },
});

export const selectPublicationsAreFresh = (state) => !!state.publications?.lastFetch && (Date.now() - state.publications.lastFetch) < CACHE_TTL;
export const selectFeaturedAreFresh = (state) => !!state.publications?.featuredLastFetch && (Date.now() - state.publications.featuredLastFetch) < CACHE_TTL;

const normalizeFilters = (filters = {}) => {
  const out = {};
  out.publicationType = Array.isArray(filters.publicationType) ? [...filters.publicationType].sort() : (filters.publicationType ? [filters.publicationType] : []);
  out.hasDiscount = !!filters.hasDiscount;
  out.maxPrice = typeof filters.maxPrice === 'number' ? filters.maxPrice : (typeof filters.price === 'number' ? filters.price : (filters.maxPrice || 10000));
  out.minPrice = typeof filters.minPrice === 'number' ? filters.minPrice : (filters.minPrice || 0);
  out.query = (filters.query || '').trim();
  return out;
};

export const selectCachedPublications = (state, page = 0, filters = {}) => {
  try {
    const key = JSON.stringify({ page, filters: normalizeFilters(filters) });
    const entry = state.publications?.cache?.[key];
    if (!entry) return null;
    if ((Date.now() - entry.lastFetch) > CACHE_TTL) return null;
    return entry;
  } catch (e) {
    return null;
  }
};

export const selectOwnerPublicationEntry = (state, ownerId) => state.publications.byOwner[ownerId] || { items: [], status: 'idle', error: null };
export const selectOwnerPublications = createSelector([
  selectOwnerPublicationEntry
], entry => entry.items);
export const selectOwnerPublicationsFresh = (state, ownerId) => {
  const entry = state.publications.byOwner[ownerId];
  return !!entry?.lastFetch && (Date.now() - entry.lastFetch) < OWNER_CACHE_TTL;
};

export const selectCurrentPublication = (state) => state.publications.current;
export const selectPublicationIsFresh = (state, id) => {
  const entry = state.publications.byId[id];
  return !!entry?.lastFetch && (Date.now() - entry.lastFetch) < CACHE_TTL;
};

export const {
  invalidatePublicationsCache,
  invalidateFeaturedCache,
  clearPublicationsError,
  invalidateOwnerCache,
  clearOwnerError,
  invalidatePublicationById,
  loadCachedPublications,
} = publicationsSlice.actions;
export default publicationsSlice.reducer;
