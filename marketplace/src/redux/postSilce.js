import { createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
/*
const URL = 'https://api.example.com/data';

export const fetchData = createAsyncThunk('data/fetchData', async () => {
    const {data} = await axios.get(URL);
    return data;
});

const dataSlice = createSlice({
    name: 'data',
    initialState: {
        items: [],
        loading: false,
        error: null,
    },
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(fetchData.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchData.fulfilled, (state, action) => {
                state.loading = false;
                state.items = action.payload;
            })
            .addCase(fetchData.rejected, (state, action) => {
                state.loading = false;
                state.error = action.error.message;
            });
    },
});

export default dataSlice.reducer;

*/