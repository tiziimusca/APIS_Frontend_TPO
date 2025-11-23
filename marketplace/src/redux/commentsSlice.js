import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { getCommentsByUserId } from '../services/commentService';
import { getPublicationById } from '../services/publicationService';
import { 
  getCommentsByPublicationId, 
  createComment as createCommentAPI, 
  deleteComment as deleteCommentAPI 
} from '../services/commentService';

const CACHE_TTL = 5 * 60 * 1000; // 5 minutos

export const fetchCommentsByUserId = createAsyncThunk(
  'comments/fetchCommentsByUserId',
  async ({ userId, page = 0, size = 20 }, { rejectWithValue }) => {
    try {
      const res = await getCommentsByUserId(userId, page, size);
      const commentsList = res.content || res || [];
      // Enrich with publication data
      const enriched = await Promise.all(
        commentsList.map(async (c) => {
          if (c.publicationId) {
            try {
              const pub = await getPublicationById(c.publicationId);
              return { ...c, publication: pub };
            } catch {
              return c;
            }
          }
          return c;
        })
      );
      return { userId, items: enriched };
    } catch (err) {
      const msg = err?.response?.data?.message || err?.message || 'No se pudo cargar los comentarios';
      return rejectWithValue(msg);
    }
  }
);

export const fetchCommentsByPublication = createAsyncThunk(
  'comments/fetchCommentsByPublication',
  async (publicationId, { rejectWithValue }) => {
    try {
      const res = await getCommentsByPublicationId(publicationId);
      const list = res?.content ?? res ?? [];
  
      return list;
    } catch (err) {
      return rejectWithValue(err.response?.data || err.message);
    }
  }
);
 
export const removeComment = createAsyncThunk(
  'comments/remove',
  async (commentId, { rejectWithValue }) => {
    try {
      await deleteCommentAPI(commentId);
      return commentId;
    } catch (err) {
      return rejectWithValue(err.response?.data || err.message);
    }
  }
);
 
export const createComment = createAsyncThunk(
  'comments/create',
  async (commentPayload, { rejectWithValue }) => {
    try {
      const created = await createCommentAPI(commentPayload);
      return created;
    } catch (err) {
      return rejectWithValue(err.response?.data || err.message);
    }
  }
);

const commentsSlice = createSlice({
  name: 'comments',
  initialState: {
    byUser: {}, // { [userId]: { items, lastFetch, status, error } }
    byPublication: {}, // { [publicationId]: { items, lastFetch, status, error } }
    items: [], // lista global temporal (legacy)
    loading: false,
    error: null,
  },
  reducers: {
    invalidateCommentsCache: (state, action) => {
      const userId = action.payload;
      if (state.byUser[userId]) {
        state.byUser[userId].lastFetch = 0;
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCommentsByUserId.pending, (state, action) => {
        const userId = action.meta.arg.userId;
        if (!state.byUser[userId]) state.byUser[userId] = {};
        state.byUser[userId].status = 'pending';
        state.byUser[userId].error = null;
      })
      .addCase(fetchCommentsByUserId.fulfilled, (state, action) => {
        const { userId, items } = action.payload;
        state.byUser[userId] = {
          items,
          lastFetch: Date.now(),
          status: 'succeeded',
          error: null,
        };
      })
      .addCase(fetchCommentsByUserId.rejected, (state, action) => {
        const userId = action.meta.arg.userId;
        if (!state.byUser[userId]) state.byUser[userId] = {};
        state.byUser[userId].status = 'failed';
        state.byUser[userId].error = action.payload;
      })
      // fetch comments by publication
      .addCase(fetchCommentsByPublication.pending, (state, action) => {
        const publicationId = action.meta.arg;
        state.loading = true;
        state.error = null;
        if (!state.byPublication[publicationId]) {
          state.byPublication[publicationId] = { items: [], status: 'pending', error: null };
        }
        state.byPublication[publicationId].status = 'pending';
      })
      .addCase(fetchCommentsByPublication.fulfilled, (state, action) => {
        const publicationId = action.meta.arg;
        state.loading = false;
        state.items = action.payload; // mantener compatibilidad legacy
        state.byPublication[publicationId] = {
          items: action.payload,
          lastFetch: Date.now(),
          status: 'succeeded',
          error: null,
        };
      })
      .addCase(fetchCommentsByPublication.rejected, (state, action) => {
        const publicationId = action.meta.arg;
        state.loading = false;
        state.error = action.payload || 'Error al cargar comentarios';
        if (!state.byPublication[publicationId]) {
          state.byPublication[publicationId] = { items: [], status: 'failed', error: null };
        }
        state.byPublication[publicationId].status = 'failed';
        state.byPublication[publicationId].error = action.payload || 'Error al cargar comentarios';
      })
    
      // remove comment
      .addCase(removeComment.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(removeComment.fulfilled, (state, action) => {
        state.loading = false;
        const id = action.payload;
        
        // Remover de items global (legacy)
        if (Array.isArray(state.items)) {
          state.items = state.items.filter((c) => c.id !== id);
        }
        
        // Remover de byPublication
        Object.keys(state.byPublication || {}).forEach((pubId) => {
          const entry = state.byPublication[pubId];
          if (entry?.items) {
            entry.items = entry.items.filter((c) => (c.id ?? c.commentId) !== id);
          }
        });
        
        // Remover de byUser
        Object.keys(state.byUser || {}).forEach((uid) => {
          const entry = state.byUser[uid];
          if (entry?.items) {
            entry.items = entry.items.filter((c) => (c.id ?? c.commentId) !== id);
          }
        });
      })
      .addCase(removeComment.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'No se pudo eliminar comentario';
      })
 
      // create comment
      .addCase(createComment.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createComment.fulfilled, (state, action) => {
        state.loading = false;
        const created = action.payload;
        const pubId = created.publicationId || created.publication_id;
        
        // Agregar a byPublication si existe
        if (pubId && state.byPublication[pubId]) {
          state.byPublication[pubId].items.push(created);
        }
        
        // Agregar a byUser si existe
        const uid = created.userId;
        if (uid && state.byUser[uid]) {
          if (!state.byUser[uid].items) state.byUser[uid].items = [];
          state.byUser[uid].items.push(created);
        }
      })
      .addCase(createComment.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'No se pudo crear comentario';
      });
 
  },
});
 
export const selectCommentsAreFresh = (state, userId) => {
  // Defensive: if state or state.comments or state.comments.byUser is undefined, return false
  if (!state || !state.comments || !state.comments.byUser) return false;
  const entry = state.comments.byUser[userId];
  if (!entry || !entry.lastFetch) return false;
  return Date.now() - entry.lastFetch < CACHE_TTL;
};

export const { invalidateCommentsCache } = commentsSlice.actions;
export default commentsSlice.reducer;
