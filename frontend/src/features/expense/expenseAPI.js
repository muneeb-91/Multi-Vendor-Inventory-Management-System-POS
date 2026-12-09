import axios from "../../services/axios.js";

export const getExpensesRequest = async (params = {}) => {
  const res = await axios.get("/expense/expenses", { params });
  return res.data;
};

export const createExpenseRequest = async (payload) => {
  const res = await axios.post("/expense/expenses", payload);
  return res.data;
};
