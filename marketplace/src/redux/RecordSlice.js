// RecordSlice.js
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { getPurchaseDetailsByUserId } from "../services/purchaseDetailService";
import { jwtDecode } from "jwt-decode";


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
  },
  reducers: {},

  extraReducers: (builder) => {
    builder
      .addCase(fetchRecords.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchRecords.fulfilled, (state, action) => {
        state.purchases = action.payload;
        state.loading = false;
      })
      .addCase(fetchRecords.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export default recordSlice.reducer;
