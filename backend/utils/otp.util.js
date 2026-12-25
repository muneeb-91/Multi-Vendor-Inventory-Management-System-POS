import crypto from "crypto";

const DISPOSABLE_DOMAINS = new Set([
  "example.com", "example.org", "example.net", "test.com", "test.org", "test.net",
  "testing.com", "fake.com", "sample.com", "dummy.com", "mailinator.com",
  "guerrillamail.com", "guerrillamailblock.com", "10minutemail.com", "tempmail.com",
  "temp-mail.org", "yopmail.com", "trashmail.com", "fakeinbox.com", "dispostable.com",
  "maildrop.cc", "getnada.com", "sharklasers.com", "spam4.me", "grr.la",
  "mintemail.com", "mytrashmail.com", "tempail.com", "throwawaymail.com",
]);

const BLOCKED_TLDS = new Set([
  "test", "invalid", "example", "localhost", "local", "internal",
]);

export const normalizeEmail = (value) => String(value || "").trim().toLowerCase();

export const assertRealEmail = (rawEmail) => {
  const email = normalizeEmail(rawEmail);
  const parts = email.split("@");
  if (parts.length !== 2) throw "Please enter a valid email address.";

  const [local, domain] = parts;
  if (!local || !domain || !domain.includes(".")) {
    throw "Please enter a valid email address.";
  }

  const tld = domain.split(".").pop();
  if (tld.length < 2 || !/^[a-z]{2,}$/.test(tld) || BLOCKED_TLDS.has(tld)) {
    throw "Please use a real email address with a valid domain.";
  }

  if (DISPOSABLE_DOMAINS.has(domain)) {
    throw "Temporary or test email addresses are not allowed. Please use a real email address.";
  }

  return email;
};

export const generateOtp = () => String(crypto.randomInt(100000, 1000000));

const otpSecret = () => process.env.OTP_HASH_SECRET || process.env.JWT_SECRET_KEY || "stockflow-otp-secret";

export const hashOtp = (code, email, purpose) =>
  crypto
    .createHmac("sha256", otpSecret())
    .update(`${purpose}:${email}:${code}`)
    .digest("hex");

export const verifyOtpHash = (code, email, purpose, expectedHash) => {
  const actual = hashOtp(code, email, purpose);
  const a = Buffer.from(actual, "hex");
  const b = Buffer.from(String(expectedHash || ""), "hex");
  return a.length === b.length && crypto.timingSafeEqual(a, b);
};
