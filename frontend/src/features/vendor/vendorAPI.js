import axios from "../../services/axios.js";

export const getAllVendorsRequest = async () => {
  const response = await axios.get("/vendor/requests");
  return response.data;
};

export const updateVendorStatusRequest = async (id, status) => {
  const res = await axios.patch(`/vendor/${id}/status`, { status });
  return res.data;
};

export const getVendorProfileRequest = async () => {
  const res = await axios.get("/vendor/me");
  return res.data;
};

export const updateVendorProfileRequest = async (payload) => {
  const res = await axios.patch("/vendor/me", payload);
  return res.data;
};

export const changeVendorPasswordRequest = async (payload) => {
  const res = await axios.patch("/vendor/change-password", payload);
  return res.data;
};
