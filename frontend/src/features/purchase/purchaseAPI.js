import axios from "../../services/axios.js";

export const getPurchasesRequest = async (params = {}) => {
  const res = await axios.get("/purchase/purchases", { params });
  return res.data;
};

export const createPurchaseRequest = async (payload) => {
  const res = await axios.post("/purchase/purchases", payload);
  return res.data;
};
