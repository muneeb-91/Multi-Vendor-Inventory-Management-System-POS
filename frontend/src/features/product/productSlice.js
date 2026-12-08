import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  products: [],
  currentProduct: null,
  fetchProductsLoading: false,
  addProductLoading: false,
  updateProductLoading: false,
  deleteProductLoading: false,
};

const productSlice = createSlice({
  name: "products",
  initialState,
  reducers: {
    fetchProductsStart: (state) => { state.fetchProductsLoading = true; },
    fetchProductsSuccess: (state, action) => { state.fetchProductsLoading = false; state.products = action.payload; },
    fetchProductsFailure: (state) => { state.fetchProductsLoading = false; state.products = []; },
    fetchProductByIdSuccess: (state, action) => { state.currentProduct = action.payload; },
    clearCurrentProduct: (state) => { state.currentProduct = null; },
    addProductStart: (state) => { state.addProductLoading = true; },
    addProductSuccess: (state, action) => { state.addProductLoading = false; state.products.unshift(action.payload); },
    addProductFailure: (state) => { state.addProductLoading = false; },
    updateProductStart: (state) => { state.updateProductLoading = true; },
    updateProductSuccess: (state, action) => {
      state.updateProductLoading = false;
      const i = state.products.findIndex((p) => p._id === action.payload._id);
      if (i !== -1) state.products[i] = action.payload;
      if (state.currentProduct?._id === action.payload._id) state.currentProduct = action.payload;
    },
    updateProductFailure: (state) => { state.updateProductLoading = false; },
    deleteProductStart: (state) => { state.deleteProductLoading = true; },
    deleteProductSuccess: (state, action) => {
      state.deleteProductLoading = false;
      state.products = state.products.filter((p) => p._id !== action.payload);
    },
    deleteProductFailure: (state) => { state.deleteProductLoading = false; },
  },
});

export const {
  fetchProductsStart, fetchProductsSuccess, fetchProductsFailure,
  fetchProductByIdSuccess, clearCurrentProduct,
  addProductStart, addProductSuccess, addProductFailure,
  updateProductStart, updateProductSuccess, updateProductFailure,
  deleteProductStart, deleteProductSuccess, deleteProductFailure,
} = productSlice.actions;
export default productSlice.reducer;
