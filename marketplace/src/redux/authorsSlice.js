import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { 
  getAllAuthors, 
  createAuthor as createAuthorAPI, 
  updateAuthor as updateAuthorAPI, 
  deleteAuthor as deleteAuthorAPI, 
  getAuthorByName, 
  getAuthorsByNationality,
  getAuthorById
} from '../services/authorService';

const PAGE_SIZE = 200;
const AUTHOR_ID_CACHE_TTL = 5 * 60 * 1000; // 5 minutos

// Normalize para comparaciones
const normalize = (s = '') => s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();

// Thunk para obtener todos los autores
export const fetchAuthors = createAsyncThunk(
  'authors/fetchAuthors',
  async (_, { rejectWithValue }) => {
    try {
      const raw = await getAllAuthors(0, PAGE_SIZE);
      const list = raw.content || raw || [];
      const authors = Array.isArray(list) ? list : [];
      const totalPages = raw.totalPages || 1;
      return { authors, totalPages };
    } catch (error) {
      return rejectWithValue(error.message || 'No se pudieron cargar los autores');
    }
  }
);

// Thunk para buscar autores (por nombre, nacionalidad o ambos)
export const searchAuthors = createAsyncThunk(
  'authors/searchAuthors',
  async ({ nameFilter, nationalityFilter }, { rejectWithValue }) => {
    try {
      let list = [];
      let totalPages = 1;

      if (nameFilter.trim() && nationalityFilter.trim()) {
        const res = await getAuthorByName(nameFilter.trim());
        let arr = res.content || res || [];
        if (!Array.isArray(arr)) arr = [arr];
        list = arr.filter(a => normalize(a.nationality) === normalize(nationalityFilter.trim()));
      } else if (nameFilter.trim()) {
        const res = await getAuthorByName(nameFilter.trim());
        let arr = res.content || res || [];
        if (!Array.isArray(arr)) arr = [arr];
        list = arr;
      } else if (nationalityFilter.trim()) {
        const res = await getAuthorsByNationality(nationalityFilter.trim());
        let arr = res.content || res || [];
        if (!Array.isArray(arr)) arr = [arr];
        list = arr;
      } else {
        const res = await getAllAuthors(0, PAGE_SIZE);
        let arr = res.content || res || [];
        if (!Array.isArray(arr)) arr = [arr];
        list = arr;
        totalPages = res.totalPages || 1;
      }

      return { authors: list, totalPages };
    } catch (error) {
      return rejectWithValue(error.message || 'No se pudieron buscar los autores');
    }
  }
);

// Thunk para obtener autor por ID con caché TTL (condition corta si fresco)
export const fetchAuthorById = createAsyncThunk(
  'authors/fetchById',
  async (id, { rejectWithValue }) => {
    try {
      const data = await getAuthorById(id);
      return { id, data };
    } catch (error) {
      // Si es 404 devolvemos null controlado
      if (error?.response?.status === 404) {
        return { id, data: null, notFound: true };
      }
      return rejectWithValue(error.message || 'Error al obtener autor');
    }
  },
  {
    condition: (id, { getState }) => {
      const entry = getState().authors?.byId?.[id];
      if (!entry || !entry.lastFetch) return true;
      const fresh = Date.now() - entry.lastFetch < AUTHOR_ID_CACHE_TTL;
      return !fresh;
    }
  }
);

// Thunk para crear autor
export const createAuthor = createAsyncThunk(
  'authors/createAuthor',
  async (authorData, { rejectWithValue }) => {
    try {
      const payload = { ...authorData };
      if (!payload.birthDate) payload.birthDate = null;
      if (!payload.deathDate) payload.deathDate = null;
      const newAuthor = await createAuthorAPI(payload);
      return newAuthor;
    } catch (error) {
      return rejectWithValue(error.message || 'No se pudo crear el autor');
    }
  }
);

// Thunk para actualizar autor
export const updateAuthor = createAsyncThunk(
  'authors/updateAuthor',
  async ({ id, authorData }, { rejectWithValue }) => {
    try {
      const payload = { ...authorData };
      if (!payload.birthDate) payload.birthDate = null;
      if (!payload.deathDate) payload.deathDate = null;
      const updatedAuthor = await updateAuthorAPI(id, payload);
      return { id, updatedAuthor };
    } catch (error) {
      return rejectWithValue(error.message || 'No se pudo actualizar el autor');
    }
  }
);

// Thunk para eliminar autor
export const deleteAuthor = createAsyncThunk(
  'authors/deleteAuthor',
  async (authorId, { rejectWithValue }) => {
    try {
      await deleteAuthorAPI(authorId);
      return authorId;
    } catch (error) {
      return rejectWithValue(error.message || 'No se pudo eliminar el autor');
    }
  }
);

// Thunk para obtener nacionalidades únicas
export const fetchNationalities = createAsyncThunk(
  'authors/fetchNationalities',
  async (_, { rejectWithValue }) => {
    try {
      const raw = await getAllAuthors(0, PAGE_SIZE);
      const list = raw.content || raw || [];
      const allNats = (Array.isArray(list) ? list : []).map(a => a.nationality).filter(Boolean);
      const uniqueNats = Array.from(new Set(allNats)).sort();
      return uniqueNats;
    } catch (error) {
      return rejectWithValue(error.message || 'No se pudieron cargar las nacionalidades');
    }
  }
);

const authorsSlice = createSlice({
  name: 'authors',
  initialState: {
    items: [],
    nationalities: [],
    status: 'idle', // idle | pending | succeeded | failed
    error: null,
    totalPages: 1,
    saving: false,
    savingError: null,
    deleting: {}, // { [authorId]: 'pending' | 'failed' }
    lastFetch: null, // timestamp del último fetch exitoso
    byId: {}, // { [id]: { data, status, error, lastFetch, notFound } }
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
  },
  extraReducers: (builder) => {
    builder
      // fetchAuthors
      .addCase(fetchAuthors.pending, (state) => {
        state.status = 'pending';
        state.error = null;
      })
      .addCase(fetchAuthors.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload.authors;
        state.totalPages = action.payload.totalPages;
        state.lastFetch = Date.now();
      })
      .addCase(fetchAuthors.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload;
      })
      // searchAuthors
      .addCase(searchAuthors.pending, (state) => {
        state.status = 'pending';
        state.error = null;
      })
      .addCase(searchAuthors.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload.authors;
        state.totalPages = action.payload.totalPages;
      })
      .addCase(searchAuthors.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload;
      })
      // createAuthor
      .addCase(createAuthor.pending, (state) => {
        state.saving = true;
        state.savingError = null;
      })
      .addCase(createAuthor.fulfilled, (state, action) => {
        state.saving = false;
        // Añadir el nuevo autor a la lista
        if (action.payload) {
          state.items.push(action.payload);
        }
      })
      .addCase(createAuthor.rejected, (state, action) => {
        state.saving = false;
        state.savingError = action.payload;
      })
      // updateAuthor
      .addCase(updateAuthor.pending, (state) => {
        state.saving = true;
        state.savingError = null;
      })
      .addCase(updateAuthor.fulfilled, (state, action) => {
        state.saving = false;
        const { id, updatedAuthor } = action.payload;
        const index = state.items.findIndex(a => a.id === id);
        if (index !== -1 && updatedAuthor) {
          state.items[index] = updatedAuthor;
        }
      })
      .addCase(updateAuthor.rejected, (state, action) => {
        state.saving = false;
        state.savingError = action.payload;
      })
      // deleteAuthor
      .addCase(deleteAuthor.pending, (state, action) => {
        state.deleting[action.meta.arg] = 'pending';
      })
      .addCase(deleteAuthor.fulfilled, (state, action) => {
        const authorId = action.payload;
        delete state.deleting[authorId];
        state.items = state.items.filter(a => a.id !== authorId);
      })
      .addCase(deleteAuthor.rejected, (state, action) => {
        state.deleting[action.meta.arg] = 'failed';
      })
      // fetchNationalities
      .addCase(fetchNationalities.pending, (state) => {
        // No cambiar status principal
      })
      .addCase(fetchNationalities.fulfilled, (state, action) => {
        state.nationalities = action.payload;
      })
      .addCase(fetchNationalities.rejected, (state) => {
        state.nationalities = [];
      });
    // fetchAuthorById
    builder
      .addCase(fetchAuthorById.pending, (state, action) => {
        const id = action.meta.arg;
        if (!state.byId[id]) state.byId[id] = { data: null, status: 'idle', error: null, lastFetch: 0, notFound: false };
        state.byId[id].status = 'pending';
        state.byId[id].error = null;
      })
      .addCase(fetchAuthorById.fulfilled, (state, action) => {
        const { id, data, notFound } = action.payload;
        state.byId[id] = { data, status: 'succeeded', error: null, lastFetch: Date.now(), notFound: !!notFound };
        // opcional: si data existe, actualizar items (sin duplicar)
        if (data) {
          const exists = state.items.some(a => a.id === data.id);
          if (!exists) state.items.push(data);
        }
      })
      .addCase(fetchAuthorById.rejected, (state, action) => {
        const id = action.meta.arg;
        if (!state.byId[id]) state.byId[id] = { data: null, status: 'idle', error: null, lastFetch: 0, notFound: false };
        state.byId[id].status = 'failed';
        state.byId[id].error = action.payload || action.error?.message;
      });
  },
});

export const { clearError, clearSavingError, invalidateCache } = authorsSlice.actions;

// Selector para verificar si los datos están frescos (menos de 5 minutos)
export const selectAuthorsAreFresh = (state) => {
  const CACHE_TIME = 5 * 60 * 1000; // 5 minutos
  return state.authors.lastFetch && (Date.now() - state.authors.lastFetch) < CACHE_TIME;
};

export const selectAuthorEntryById = (state, id) => state.authors.byId[id] || { data: null, status: 'idle', error: null, notFound: false };
export const selectAuthorFreshById = (state, id) => {
  const entry = state.authors.byId[id];
  if (!entry || !entry.lastFetch) return false;
  return Date.now() - entry.lastFetch < AUTHOR_ID_CACHE_TTL;
};

export default authorsSlice.reducer;
