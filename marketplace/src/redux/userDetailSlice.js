import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { getUserById, patchUser, getAllUsers, updateUser, deleteUser, createUser } from '../services/userService';
import { registerUser } from './authSlice';
import { jwtDecode } from 'jwt-decode';

export const fetchUserById = createAsyncThunk(
  'userDetail/fetchUserById',
  async (userId, { rejectWithValue }) => {
    try {
      const res = await getUserById(userId);
      return res;
    } catch (err) {
      const msg = err?.response?.data?.message || err?.message || 'No se pudo cargar el usuario';
      return rejectWithValue(msg);
    }
  }
);

export const updateUserProfile = createAsyncThunk(
  'userDetail/updateUserProfile',
  async ({ userId, payload }, { rejectWithValue }) => {
    try {
      const res = await updateUser(userId, payload);
      return res;
    } catch (err) {
      const msg = err?.response?.data?.message || err?.message || 'No se pudo actualizar el perfil';
      return rejectWithValue(msg);
    }
  }
);

export const fetchAllUsers = createAsyncThunk(
  'userDetail/fetchAllUsers',
  async ({ page = 0, size = 10 } = {}, { rejectWithValue }) => {
    try {
      const res = await getAllUsers(page, size);
      return { data: res, page };
    } catch (err) {
      const msg = err?.response?.data?.message || err?.message || 'No se pudo cargar la lista de usuarios';
      return rejectWithValue(msg);
    }
  }
);

export const deleteUserById = createAsyncThunk(
  'userDetail/deleteUserById',
  async (userId, { rejectWithValue }) => {
    try {
      const res = await deleteUser(userId);
      return res;
    } catch (err) {
      const msg = err?.response?.data?.message || err?.message || 'No se pudo eliminar el usuario';
      return rejectWithValue(msg);
    }
  }
);

export const createUserThunk = createAsyncThunk(
  'userDetail/createUser',
  async (payload, { rejectWithValue }) => {
    try {
      const res = await createUser(payload);
      return res;
    } catch (err) {
      const msg = err?.response?.data?.message || err?.message || 'No se pudo crear el usuario';
      return rejectWithValue(msg);
    }
  }
);

const userDetailSlice = createSlice({
  name: 'userDetail',
  initialState: {
    user: null,
    items: [],
    totalPages: 1,
    currentPage: 0,
    status: 'idle', // idle | pending | succeeded | failed
    error: null,
    saving: false,
    savingError: null,
    lastFetch: null,
  },
  reducers: {
    clearUserDetailError: (state) => {
      state.error = null;
    },
    clearUserDetailSavingError: (state) => {
      state.savingError = null;
    },
    resetUserDetail: (state) => {
      state.user = null;
      state.status = 'idle';
      state.error = null;
      state.saving = false;
      state.savingError = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchUserById.pending, (state) => {
        state.status = 'pending';
        state.error = null;
      })
      .addCase(fetchUserById.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.user = action.payload;
      })
      .addCase(fetchUserById.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload;
      })
      // fetchAllUsers
      .addCase(fetchAllUsers.pending, (state) => {
        state.status = 'pending';
        state.error = null;
      })
      .addCase(fetchAllUsers.fulfilled, (state, action) => {
        state.status = 'succeeded';
        const res = action.payload.data;
        state.items = Array.isArray(res?.content) ? res.content : (Array.isArray(res) ? res : []);
        state.totalPages = res?.totalPages ?? 1;
        state.currentPage = action.payload.page ?? 0;
        state.lastFetch = Date.now();
      })
      .addCase(fetchAllUsers.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload;
      })
      // deleteUserById
      .addCase(deleteUserById.pending, (state) => {
        state.saving = true;
        state.savingError = null;
      })
      .addCase(deleteUserById.fulfilled, (state, action) => {
        state.saving = false;
        const removedId = action.meta.arg;
        state.items = state.items.filter((u) => String(u.userId || u.id) !== String(removedId));
      })
      // When a user is created via the auth register flow, add them to the users list
      .addCase(registerUser.fulfilled, (state, action) => {
        // The register endpoint may return only a token (access_token) and not the full user object.
        // In that case, derive a minimal user object from the original args (action.meta.arg)
        // and from the decoded token when present, so the dashboard can show the new user without refetch.
        let created = action.payload;
        const arg = action.meta?.arg || {};

        const looksLikeUser = created && (created.userId || created.id || created.email || created.name || created.surname);
        if (!looksLikeUser) {
          // Try to decode token if present
          const token = (typeof action.payload === 'object' && (action.payload.access_token || action.payload.token)) || (typeof action.payload === 'string' ? action.payload : null);
          let decoded = {};
          if (token) {
            try { decoded = jwtDecode(token) || {}; } catch (e) { decoded = {}; }
          }

          const id = decoded.userId ?? decoded.id ?? decoded.sub ?? arg.userId ?? arg.id ?? null;
          const role = decoded.role ?? arg.role ?? 'USER';

          created = {
            userId: id,
            name: arg.name || arg.firstName || '',
            surname: arg.surname || arg.lastName || '',
            prophilePhoto: arg.prophilePhoto || arg.profilePhoto || '',
            email: arg.email || (decoded.email || ''),
            birthDate: arg.birthDate || null,
            role,
            verification: arg.verification ?? false,
          };
        }

        if (!created) return;
        const id = created.userId ?? created.id ?? created.user_id;
        const exists = state.items.some(u => String(u.userId ?? u.id ?? u.user_id) === String(id));
        if (!exists) {
          state.items = [created, ...(state.items || [])];
          state.lastFetch = Date.now();
        }
      })
      .addCase(deleteUserById.rejected, (state, action) => {
        state.saving = false;
        state.savingError = action.payload;
      })
      .addCase(updateUserProfile.pending, (state) => {
        state.saving = true;
        state.savingError = null;
      })
      .addCase(updateUserProfile.fulfilled, (state, action) => {
        state.saving = false;
        state.user = action.payload;
        // Update the user in the list if present
        const updated = action.payload;
        const updatedId = updated?.userId ?? updated?.id ?? updated?.user_id;
        if (updatedId && Array.isArray(state.items)) {
          state.items = state.items.map(u => (String(u.userId ?? u.id ?? u.user_id) === String(updatedId) ? updated : u));
        }
      })
      .addCase(updateUserProfile.rejected, (state, action) => {
        state.saving = false;
        state.savingError = action.payload;
      });
  },
});

export const { clearUserDetailError, clearUserDetailSavingError, resetUserDetail } = userDetailSlice.actions;

export const selectUserAreFresh = (state) => {
  const CACHE_TIME = 5 * 60 * 1000;
  return state.userDetail.lastFetch && (Date.now() - state.userDetail.lastFetch) < CACHE_TIME;
}

export default userDetailSlice.reducer;
