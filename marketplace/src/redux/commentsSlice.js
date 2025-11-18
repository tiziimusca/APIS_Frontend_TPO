import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { getCommentsByUserId } from '../services/commentService';
import { getPublicationById } from '../services/publicationService';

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

const commentsSlice = createSlice({
  name: 'comments',
  initialState: {
    byUser: {}, // { [userId]: { items, lastFetch, status, error } }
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
