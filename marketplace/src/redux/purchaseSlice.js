import { createSlice, createAsyncThunk, current } from "@reduxjs/toolkit";
import { getAllPurchases} from "../services/purchaseService";

const PAGE_SIZE = 10;

const initialState = {
    purchase: [],
    purchases: [],
    loading: 'idle',
    error: null,
    totalPages: 1, 
    currentPage: 0,
    lastFetch: null,
};

export const fetchPurchases = createAsyncThunk(
    'purchases/fetchAll',
    async ({ page = 0, pageSize = PAGE_SIZE } = {}, { rejectWithValue }) => {
        try {
            const res = await getAllPurchases(page, pageSize);
            const list = res?.content ?? res ?? [];
            const purchases = Array.isArray(res?.content) ? list : [];
            const totalPages = res?.totalPages ?? 1;
            return { purchases, totalPages };
        } catch (error) {
            return rejectWithValue(error.message || 'No se pudieron cargar las compras');
        }
    }
);


const purchaseSlice = createSlice({
    name: 'purchases',
    initialState,
    reducers: {
        clearError: (state) => {
            state.error = null;
        },
        setPage: (state, action) => {
            state.currentPage = action.payload;
        },
    },

    extraReducers: (builder) => {
        builder
        .addCase(fetchPurchases.pending, (state) => {
            state.loading = 'loading';
            state.error = null;
        })
        .addCase(fetchPurchases.fulfilled, (state, action) => {
        state.loading = 'succeeded';
        state.purchases = action.payload.purchases;
        state.totalPages = action.payload.totalPages; 
        state.lastFetch = Date.now();
        })
        .addCase(fetchPurchases.rejected, (state, action) => {
            state.loading = 'failed';
            state.error = action.payload;
        });
    },

});

export const { clearError, setPage } = purchaseSlice.actions;

export const selectPurchasesAreFresh = (state) => {
    const CACHE_TIME = 5 * 60 * 1000; // 5 minutos
    // `purchase` is the key used in the store (see redux/store.js).
    const last = state?.purchase?.lastFetch;
    return last && (Date.now() - last) < CACHE_TIME;
}

export default purchaseSlice.reducer;