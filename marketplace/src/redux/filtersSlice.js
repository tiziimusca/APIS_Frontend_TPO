import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  query: '',
  publicationType: [],
  hasDiscount: false,
  price: 10000,
  minPrice: 0,
  page: 0,
  pageSize: 6,
};

const filtersSlice = createSlice({
  name: 'filters',
  initialState,
  reducers: {
    setFilter(state, action) {
      const { key, value } = action.payload;
      state[key] = value;
      if (key !== 'page') state.page = 0; // reset to first page when changing filters
    },
    clearFilters(state) {
      Object.assign(state, initialState);
    },
    setPage(state, action) {
      state.page = action.payload;
    },
    setPageSize(state, action) {
      state.pageSize = action.payload;
      state.page = 0;
    },
  },
});

export const { setFilter, clearFilters, setPage, setPageSize } = filtersSlice.actions;
export default filtersSlice.reducer;
