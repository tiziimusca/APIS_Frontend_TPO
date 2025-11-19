// RecordSlice.js
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { getPurchaseDetailsByUserId } from "../services/purchaseDetailService";
import { jwtDecode } from "jwt-decode";

const CACHE_TTL = 5 * 60 * 1000; // 5 minutos

export const fetchRecords = createAsyncThunk(
  "record/fetchRecords",
  async (_, thunkAPI) => {
    try {
      const token = localStorage.getItem("token");
      if (!token) return [];

      const decoded = jwtDecode(token);
      const userId = decoded.userId;

      const response = await getPurchaseDetailsByUserId(userId);
      const details = response.content || [];

      return details.map((detail) => ({
        id: detail.purchaseDetailId,
        productName: detail.productName,
        productDescription: detail.productDescription,
        date: detail.purchaseDate,
        totalPrice: detail.totalPrice,
        paymentMethod: detail.paidWith,
        publicationType: detail.publicationType,
        amount: detail.amount,
      }));
    } catch (error) {
      return thunkAPI.rejectWithValue(error.message);
    }
  }
);

const recordSlice = createSlice({
  name: "record",
  initialState: {
    purchases: [],
    loading: false,
    error: null,
    lastFetch: 0,
  },
  reducers: {
    invalidateRecordsCache: (state) => {
      state.lastFetch = 0;
    },
  },

  extraReducers: (builder) => {
    builder
      .addCase(fetchRecords.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchRecords.fulfilled, (state, action) => {
        state.purchases = action.payload;
        state.loading = false;
        state.lastFetch = Date.now();
      })
      .addCase(fetchRecords.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const selectRecordsAreFresh = (state) => {
  if (!state || !state.record || !state.record.lastFetch) return false;
  return Date.now() - state.record.lastFetch < CACHE_TTL;
};

export const { invalidateRecordsCache } = recordSlice.actions;
export default recordSlice.reducer;
