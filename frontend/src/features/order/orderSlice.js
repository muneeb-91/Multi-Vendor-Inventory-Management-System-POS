import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  orders: [],
  fetchOrdersLoading: false,
  createOrderLoading: false,
  cancelOrderLoading: false,
};

const orderSlice = createSlice({
  name: "orders",
  initialState,
  reducers: {
    fetchOrdersStart: (state) => { state.fetchOrdersLoading = true; },
    fetchOrdersSuccess: (state, action) => { state.fetchOrdersLoading = false; state.orders = action.payload; },
    fetchOrdersFailure: (state) => { state.fetchOrdersLoading = false; state.orders = []; },
    createOrderStart: (state) => { state.createOrderLoading = true; },
    createOrderSuccess: (state, action) => { state.createOrderLoading = false; state.orders.unshift(action.payload); },
    createOrderFailure: (state) => { state.createOrderLoading = false; },
    cancelOrderStart: (state) => { state.cancelOrderLoading = true; },
    cancelOrderSuccess: (state, action) => {
      state.cancelOrderLoading = false;
      const i = state.orders.findIndex((o) => o._id === action.payload._id);
      if (i !== -1) state.orders[i] = action.payload;
    },
    cancelOrderFailure: (state) => { state.cancelOrderLoading = false; },
  },
});

export const {
  fetchOrdersStart, fetchOrdersSuccess, fetchOrdersFailure,
  createOrderStart, createOrderSuccess, createOrderFailure,
  cancelOrderStart, cancelOrderSuccess, cancelOrderFailure,
} = orderSlice.actions;
export default orderSlice.reducer;
