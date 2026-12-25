import { joi } from "../config/joi.js";

const captchaToken = joi.string().required().messages({
  "any.required": "Captcha verification is required",
  "string.empty": "Captcha verification is required",
});

export const sendSignupOtpSchema = joi.object({
  ownerName: joi.string().trim().required(),
  shopName: joi.string().trim().required(),
  email: joi.string().email().required(),
  phone: joi.string().max(12).trim().required(),
  password: joi.string().min(6).max(12).required(),
  confirm_password: joi.string().valid(joi.ref("password")).required(),
  businessAddress: joi.string().trim().required(),
  captchaToken,
});

export const verifySignupOtpSchema = joi.object({
  email: joi.string().email().required(),
  otp: joi.string().pattern(/^\d{6}$/).required().messages({
    "string.pattern.base": "OTP must be a 6-digit code",
  }),
  captchaToken,
});

export const resendOtpSchema = joi.object({
  email: joi.string().email().required(),
  purpose: joi.string().valid("signup", "login").required(),
  captchaToken,
});

export const loginSchema = joi.object({
  email: joi.string().email().required(),
  password: joi.string().min(6).max(12).required(),
  captchaToken,
});

export const verifyLoginOtpSchema = joi.object({
  email: joi.string().email().required(),
  otp: joi.string().pattern(/^\d{6}$/).required().messages({
    "string.pattern.base": "OTP must be a 6-digit code",
  }),
  captchaToken,
});
