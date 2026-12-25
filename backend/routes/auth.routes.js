import { Router } from "express";
const router = Router();

import {
  sendSignupOtp,
  verifySignupOtp,
  resendOtp,
  verifyLoginOtp,
} from "../controllers/auth.controller.js";

import {
  sendSignupOtpSchema,
  verifySignupOtpSchema,
  resendOtpSchema,
  verifyLoginOtpSchema,
} from "../validations/auth.validation.js";

import { validate } from "../middlewares/validate.js";

router.post("/send-signup-otp", validate(sendSignupOtpSchema), sendSignupOtp);
router.post("/verify-signup-otp", validate(verifySignupOtpSchema), verifySignupOtp);
router.post("/resend-otp", validate(resendOtpSchema), resendOtp);
router.post("/verify-login-otp", validate(verifyLoginOtpSchema), verifyLoginOtp);

export default router;
