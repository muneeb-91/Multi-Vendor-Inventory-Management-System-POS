import axios from "../../services/axios.js";

export const getAdminDashboardRequest = async () => {
  const res = await axios.get("/admin/dashboard");
  return res.data;
};

export const getAdminVendorsRequest = async () => {
  const res = await axios.get("/admin/vendors");
  return res.data;
};

export const getAdminVendorDetailsRequest = async (id) => {
  const res = await axios.get(`/admin/vendors/${id}`);
  return res.data;
};

export const getAdminOrdersRequest = async () => {
  const res = await axios.get("/admin/orders");
  return res.data;
};

export const getAdminAnalyticsRequest = async () => {
  const res = await axios.get("/admin/analytics");
  return res.data;
};

export const changeAdminPasswordRequest = async (payload) => {
  const res = await axios.patch("/admin/change-password", payload);
  return res.data;
};
