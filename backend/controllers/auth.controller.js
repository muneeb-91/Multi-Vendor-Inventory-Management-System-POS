import User from "../models/user.model.js";
import Vendor from "../models/vendor.model.js";
import mongoose from "mongoose";
import bcrypt from "bcrypt";
import { generateToken } from "../utils/generateToken.js";
import { buildUserResponse } from "../services/auth.service.js";
import { sendOtpEmail } from "../lib/mailer.js";
import { verifyTurnstile } from "../services/turnstile.service.js";
import { assertRealEmail, generateOtp, hashOtp, verifyOtpHash } from "../utils/otp.util.js";
import OtpVerification from "../models/otp.model.js";

const otpTtlMs = () => (Number(process.env.OTP_EXPIRES_MINUTES) || 10) * 60 * 1000;
const resendCooldownMs = () => (Number(process.env.OTP_RESEND_SECONDS) || 60) * 1000;
const MAX_ATTEMPTS = 5;

const issueOtp = async (email, purpose, payload) => {
  const code = generateOtp();
  const now = new Date();
  const record = {
    email,
    purpose,
    codeHash: hashOtp(code, email, purpose),
    payload: payload || null,
    attempts: 0,
    lastSentAt: now,
    expiresAt: new Date(now.getTime() + otpTtlMs()),
  };

  await OtpVerification.findOneAndUpdate(
    { email, purpose },
    { $set: record },
    { upsert: true, new: true },
  );

  await sendOtpEmail(email, code, purpose === "login" ? "login" : "verification");
  return resendCooldownMs() / 1000;
};

export const sendSignupOtp = async (req, res) => {
  await verifyTurnstile(req.body.captchaToken, req.ip);

  const {
    ownerName, shopName, email: rawEmail, phone, password,
    businessAddress,
  } = req.body;

  const email = assertRealEmail(rawEmail);

  const existing = await User.findOne({ email });
  if (existing) throw "This email is already registered.";

  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash(password, salt);

  const resendAfter = await issueOtp(email, "signup", {
    ownerName: String(ownerName).trim(),
    shopName: String(shopName).trim(),
    phone: String(phone).trim(),
    businessAddress: String(businessAddress).trim(),
    passwordHash,
  });

  res.status(200).json({
    success: true,
    message: "A verification code has been sent to your email address.",
    email,
    resendAfter,
  });
};

export const verifySignupOtp = async (req, res) => {
  await verifyTurnstile(req.body.captchaToken, req.ip);

  const email = assertRealEmail(req.body.email);
  const { otp } = req.body;

  const record = await OtpVerification.findOne({ email, purpose: "signup" });
  if (!record) throw "Verification code has expired. Please request a new one.";

  if (record.attempts >= MAX_ATTEMPTS) {
    await OtpVerification.deleteOne({ _id: record._id });
    throw "Too many incorrect attempts. Please request a new code.";
  }

  if (!verifyOtpHash(otp, email, "signup", record.codeHash)) {
    record.attempts += 1;
    await record.save();
    throw "Invalid verification code.";
  }

  const existing = await User.findOne({ email });
  if (existing) {
    await OtpVerification.deleteOne({ _id: record._id });
    throw "This email is already registered.";
  }

  const payload = record.payload;
  if (!payload || !payload.passwordHash) {
    await OtpVerification.deleteOne({ _id: record._id });
    throw "Registration session expired. Please start again.";
  }

  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const user = await User.create(
      [{ email, password: payload.passwordHash, role: "vendor" }],
      { session },
    );

    await Vendor.create(
      [{
        userId: user[0]._id,
        ownerName: payload.ownerName,
        shopName: payload.shopName,
        phone: payload.phone,
        businessAddress: payload.businessAddress,
      }],
      { session },
    );

    await session.commitTransaction();
    await OtpVerification.deleteOne({ _id: record._id });
  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    session.endSession();
  }

  res.status(201).json({
    success: true,
    message: "Email verified. Registration submitted, waiting for admin approval.",
  });
};

export const resendOtp = async (req, res) => {
  await verifyTurnstile(req.body.captchaToken, req.ip);

  const email = assertRealEmail(req.body.email);
  const { purpose } = req.body;

  const record = await OtpVerification.findOne({ email, purpose });
  if (!record) throw "No verification request found. Please start again.";

  const elapsed = Date.now() - new Date(record.lastSentAt).getTime();
  if (elapsed < resendCooldownMs()) {
    const wait = Math.ceil((resendCooldownMs() - elapsed) / 1000);
    throw `Please wait ${wait} seconds before requesting another code.`;
  }

  if (purpose === "login") {
    const user = await User.findOne({ email });
    if (!user) throw "No account found with this email address.";
  } else {
    const existing = await User.findOne({ email });
    if (existing) throw "This email is already registered.";
  }

  const resendAfter = await issueOtp(email, purpose, record.payload);
  res.status(200).json({
    success: true,
    message: "A new verification code has been sent to your email address.",
    resendAfter,
  });
};

export const initiateLogin = async (req, res) => {
  await verifyTurnstile(req.body.captchaToken, req.ip);

  const email = assertRealEmail(req.body.email);
  const { password } = req.body;

  const user = await User.findOne({ email });
  if (!user) throw "Invalid Credentials";

  const comparePassword = await bcrypt.compare(password, user.password);
  if (!comparePassword) throw "Invalid Credentials!";

  if (process.env.LOGIN_OTP_ENABLED === "false") {
    const accessToken = generateToken(user._id, res);
    const userResponse = await buildUserResponse(user);
    return res.status(201).json({
      success: true,
      message: "Login successful",
      accessToken,
      user: userResponse,
    });
  }

  const resendAfter = await issueOtp(email, "login", null);
  res.status(200).json({
    success: true,
    otpRequired: true,
    message: "A login verification code has been sent to your email address.",
    email,
    resendAfter,
  });
};

export const verifyLoginOtp = async (req, res) => {
  await verifyTurnstile(req.body.captchaToken, req.ip);

  const email = assertRealEmail(req.body.email);
  const { otp } = req.body;

  const record = await OtpVerification.findOne({ email, purpose: "login" });
  if (!record) throw "Login code has expired. Please sign in again.";

  if (record.attempts >= MAX_ATTEMPTS) {
    await OtpVerification.deleteOne({ _id: record._id });
    throw "Too many incorrect attempts. Please sign in again.";
  }

  if (!verifyOtpHash(otp, email, "login", record.codeHash)) {
    record.attempts += 1;
    await record.save();
    throw "Invalid verification code.";
  }

  const user = await User.findOne({ email });
  if (!user) throw "Invalid Credentials";

  await OtpVerification.deleteOne({ _id: record._id });

  const accessToken = generateToken(user._id, res);
  const userResponse = await buildUserResponse(user);

  res.status(201).json({
    success: true,
    message: "Login successful",
    accessToken,
    user: userResponse,
  });
};
