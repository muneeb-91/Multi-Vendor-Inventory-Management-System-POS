import axios from "../../services/axios.js";

export const getProductsRequest = async () => {
  const res = await axios.get("/product/products");
  return res.data;
};

export const getProductByIdRequest = async (id) => {
  const res = await axios.get(`/product/products/${id}`);
  return res.data;
};

export const addProductRequest = async (payload) => {
  const res = await axios.post("/product/products", payload);
  return res.data;
};

export const updateProductRequest = async (id, payload) => {
  const res = await axios.patch(`/product/products/${id}`, payload);
  return res.data;
};

export const deleteProductRequest = async (id) => {
  const res = await axios.delete(`/product/products/${id}`);
  return res.data;
};
