import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { register as registerAPI, authenticate } from '../services/authService';
import { jwtDecode } from 'jwt-decode';

export const registerUser = createAsyncThunk(
  'auth/registerUser',
  async (payload, { rejectWithValue }) => {
    try {
      const res = await registerAPI(payload);
      return res;
    } catch (err) {
      const msg = err?.response?.data?.message || err?.message || 'Ocurrió un error al registrarte.';
      return rejectWithValue(msg);
    }
  }
);

export const loginUser = createAsyncThunk(
  'auth/loginUser',
  async ({ email, password }, { rejectWithValue }) => {
    try {
      const res = await authenticate({ email, password });
      let decoded = {};
      if (res?.access_token) {
        try {
          decoded = jwtDecode(res.access_token) || {};
        } catch (e) {
          decoded = {};
        }
      }
      const rawId = decoded.userId ?? decoded.id;
      const numericId = rawId != null && !Number.isNaN(Number(rawId)) ? Number(rawId) : null;
      const userEmail = decoded.email || email;
      return { ...res, email: userEmail, role: decoded.role || null, userId: numericId };
    } catch (err) {
      const msg = err?.response?.data?.message || err?.message || 'Error al iniciar sesión';
      return rejectWithValue(msg);
    }
  }
);

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    registerStatus: 'idle', // idle | pending | succeeded | failed
    registerError: null,
    registerResult: null,
    loginStatus: 'idle', // idle | pending | succeeded | failed
    loginError: null,
    user: null,
  },
  reducers: {
    clearRegisterState: (state) => {
      state.registerStatus = 'idle';
      state.registerError = null;
      state.registerResult = null;
    },
    clearLoginState: (state) => {
      state.loginStatus = 'idle';
      state.loginError = null;
    },
    logout: (state) => {
      state.user = null;
      state.loginStatus = 'idle';
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(registerUser.pending, (state) => {
        state.registerStatus = 'pending';
        state.registerError = null;
        state.registerResult = null;
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.registerStatus = 'succeeded';
        state.registerResult = action.payload;
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.registerStatus = 'failed';
        state.registerError = action.payload;
      })
      .addCase(loginUser.pending, (state) => {
        state.loginStatus = 'pending';
        state.loginError = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loginStatus = 'succeeded';
        state.user = action.payload;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loginStatus = 'failed';
        state.loginError = action.payload;
      });
  },
});

export const { clearRegisterState, clearLoginState, logout } = authSlice.actions;
export default authSlice.reducer;
