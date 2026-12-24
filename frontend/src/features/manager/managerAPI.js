import axios from "../../services/axios.js";

export const getAllManagersRequest = async () => {
  const res = await axios.get("/manager/managers");
  return res.data;
};

export const addManagerRequest = async (managerData) => {
  const res = await axios.post("/manager/managers", managerData);
  return res.data;
};

export const updateManagerRequest = async (id, managerData) => {
  const res = await axios.patch(`/manager/managers/${id}`, managerData);
  return res.data;
};

export const toggleManagerStatusRequest = async (id) => {
  const res = await axios.patch(`/manager/managers/${id}/toggle-status`);
  return res.data;
};

export const deleteManagerRequest = async (id) => {
  const res = await axios.delete(`/manager/managers/${id}`);
  return res.data;
};

export const verifyVendorPasswordRequest = async (vendorPassword) => {
  const res = await axios.post("/manager/managers/verify-vendor-password", {
    vendorPassword,
  });
  return res.data;
};

export const revealManagerPasswordRequest = async (id, vendorPassword) => {
  const res = await axios.post(`/manager/managers/${id}/reveal-password`, {
    vendorPassword,
  });
  return res.data;
};

export const resetManagerPasswordRequest = async (id, payload) => {
  const res = await axios.post(`/manager/managers/${id}/reset-password`, payload);
  return res.data;
};
