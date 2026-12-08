import axios from "../../services/axios.js";

export const getOrdersRequest = async () => {
  const res = await axios.get("/order/orders");
  return res.data;
};

export const createOrderRequest = async (payload) => {
  const res = await axios.post("/order/orders", payload);
  return res.data;
};

export const cancelOrderRequest = async (id) => {
  const res = await axios.patch(`/order/orders/${id}/cancel`);
  return res.data;
};
