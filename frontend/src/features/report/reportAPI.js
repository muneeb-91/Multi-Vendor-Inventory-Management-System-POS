import axios from "../../services/axios.js";

export const getVendorReportRequest = async (params = {}) => {
  const res = await axios.get("/report/vendor", { params });
  return res.data;
};
