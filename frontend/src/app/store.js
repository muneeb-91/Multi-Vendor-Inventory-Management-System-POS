import { configureStore } from "@reduxjs/toolkit";
import authReducer from "../features/auth/authSlice.js";
import vendorReducer from "../features/vendor/vendorSlice.js";
import categoryReducer from '../features/category/categorySlice.js';
import supplierReducer from '../features/supplier/supplierSlice.js'
import productReducer from '../features/product/productSlice.js'
import orderReducer from '../features/order/orderSlice.js'
import managerReducer from '../features/manager/managerSlice.js'

export const store = configureStore({
  reducer: {
    auth: authReducer,
    vendors: vendorReducer,
    categories: categoryReducer,
    suppliers: supplierReducer,
    products: productReducer,
    orders: orderReducer,
    managers: managerReducer,
  },
});