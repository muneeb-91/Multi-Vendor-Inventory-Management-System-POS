import axios from "../../services/axios.js"

export const loginRequest = async (data) => {
  const response = await axios.post("/user/login", data);
  return response.data;
};

export const verifyLoginOtpRequest = async (data) => {
  const response = await axios.post("/auth/verify-login-otp", data);
  return response.data;
};

export const sendSignupOtpRequest = async (data) => {
  const response = await axios.post("/auth/send-signup-otp", data);
  return response.data;
};

export const verifySignupOtpRequest = async (data) => {
  const response = await axios.post("/auth/verify-signup-otp", data);
  return response.data;
};

export const resendOtpRequest = async (data) => {
  const response = await axios.post("/auth/resend-otp", data);
  return response.data;
};

export const checkAuthRequest = async () => {
  const response = await axios.get("/user/check-auth");
  return response.data;
};

export const logoutRequest = async () => {
  const response = await axios.post("/user/logout");
  return response.data;
};
