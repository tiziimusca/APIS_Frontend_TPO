import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { getUserById, patchUser } from '../services/userService';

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
      const res = await patchUser(userId, payload);
      return res;
    } catch (err) {
      const msg = err?.response?.data?.message || err?.message || 'No se pudo actualizar el perfil';
      return rejectWithValue(msg);
    }
  }
);

const userDetailSlice = createSlice({
  name: 'userDetail',
  initialState: {
    user: null,
    status: 'idle', // idle | pending | succeeded | failed
    error: null,
    saving: false,
    savingError: null,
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
      .addCase(updateUserProfile.pending, (state) => {
        state.saving = true;
        state.savingError = null;
      })
      .addCase(updateUserProfile.fulfilled, (state, action) => {
        state.saving = false;
        state.user = action.payload;
      })
      .addCase(updateUserProfile.rejected, (state, action) => {
        state.saving = false;
        state.savingError = action.payload;
      });
  },
});

export const { clearUserDetailError, clearUserDetailSavingError, resetUserDetail } = userDetailSlice.actions;
export default userDetailSlice.reducer;
