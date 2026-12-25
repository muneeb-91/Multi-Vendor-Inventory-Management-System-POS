import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import {
  User, Store, Mail, Phone, Lock, Info, ShieldCheck, Zap, Headphones, ArrowRight, ArrowLeft,
} from "lucide-react";
import Loader from "../../components/shared/Loader.jsx";
import CloudflareTurnstile from "../../components/shared/CloudflareTurnstile.jsx";
import {
  sendSignupOtpRequest,
  verifySignupOtpRequest,
  resendOtpRequest,
} from "../../features/auth/authAPI.js";

const VendorRegister = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState("details");
  const [form, setForm] = useState({
    ownerName: "",
    shopName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
    address: "",
  });
  const [otp, setOtp] = useState("");
  const [captchaToken, setCaptchaToken] = useState("");
  const [captchaKey, setCaptchaKey] = useState(0);
  const [resendIn, setResendIn] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  const resetCaptcha = () => {
    setCaptchaToken("");
    setCaptchaKey((k) => k + 1);
  };

  const countdownActive = resendIn > 0;

  useEffect(() => {
    if (!countdownActive) return;
    const timer = setInterval(() => setResendIn((s) => (s > 0 ? s - 1 : 0)), 1000);
    return () => clearInterval(timer);
  }, [countdownActive]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSendOtp = async (e) => {
    e.preventDefault();
    if (!captchaToken) {
      toast.error("Please complete the captcha verification.");
      return;
    }
    if (form.password !== form.confirmPassword) {
      toast.error("Passwords do not match.");
      return;
    }

    try {
      setSubmitting(true);
      const res = await sendSignupOtpRequest({
        ownerName: form.ownerName,
        shopName: form.shopName,
        email: form.email,
        phone: form.phone,
        password: form.password,
        confirm_password: form.confirmPassword,
        businessAddress: form.address,
        captchaToken,
      });
      setStep("otp");
      setOtp("");
      setResendIn(Number(res.resendAfter) || 60);
      resetCaptcha();
      toast.success(res.message);
    } catch (error) {
      resetCaptcha();
      toast.error(error.response?.data?.error || "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    if (!/^\d{6}$/.test(otp)) {
      toast.error("Enter the 6-digit verification code.");
      return;
    }
    if (!captchaToken) {
      toast.error("Please complete the captcha verification.");
      return;
    }

    try {
      setSubmitting(true);
      const res = await verifySignupOtpRequest({
        email: form.email,
        otp,
        captchaToken,
      });
      toast.success(res.message);
      navigate("/login", { replace: true });
    } catch (error) {
      resetCaptcha();
      toast.error(error.response?.data?.error || "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  };

  const handleResend = async () => {
    if (!captchaToken) {
      toast.error("Please complete the captcha verification.");
      return;
    }
    try {
      setSubmitting(true);
      const res = await resendOtpRequest({
        email: form.email,
        purpose: "signup",
        captchaToken,
      });
      setResendIn(Number(res.resendAfter) || 60);
      resetCaptcha();
      toast.success(res.message);
    } catch (error) {
      resetCaptcha();
      toast.error(error.response?.data?.error || "Could not resend code.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex">

      {/* Left Panel */}
      <div className="hidden lg:flex lg:w-[45%] bg-primary flex-col justify-center px-12 py-16">

        <div className="flex items-center gap-3 mb-16">
          <div className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.8">
              <rect x="2" y="3" width="20" height="5" rx="1" />
              <path d="M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8" />
              <path d="M10 12h4" />
            </svg>
          </div>
          <span className="text-white text-xl font-bold tracking-tight">StockFlow</span>
        </div>

        <div className="mb-12">
          <h2 className="text-4xl font-bold text-white leading-snug">
            Partner with the definitive enterprise network.
          </h2>
          <p className="text-gray-400 text-sm mt-4 leading-relaxed max-w-sm">
            Join our curated ecosystem of top-tier vendors. Manage your inventory, process orders seamlessly, and scale your operations with unmatched clarity and control.
          </p>
        </div>

        <ul className="space-y-5">
          <li className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full border border-secondary/30 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-4 h-4 text-secondary" />
            </div>
            <span className="text-gray-300 text-sm">Rigorous verification for quality assurance</span>
          </li>
          <li className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full border border-secondary/30 flex items-center justify-center shrink-0">
              <Zap className="w-4 h-4 text-secondary" />
            </div>
            <span className="text-gray-300 text-sm">Accelerated onboarding workflow</span>
          </li>
          <li className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full border border-secondary/30 flex items-center justify-center shrink-0">
              <Headphones className="w-4 h-4 text-secondary" />
            </div>
            <span className="text-gray-300 text-sm">Dedicated enterprise support</span>
          </li>
        </ul>
      </div>

      {/* Right Panel */}
      <div className="flex-1 flex flex-col justify-center px-8 md:px-16 py-12 bg-white overflow-y-auto">
        <div className="max-w-lg w-full mx-auto">

          <div className="mb-6">
            <h1 className="text-3xl font-bold text-primary">Vendor Registration</h1>
            <p className="text-sm text-gray-500 mt-1">
              {step === "details"
                ? "Complete your profile to request access to the StockFlow network."
                : "Verify your email address to complete your application."}
            </p>
          </div>

          <div className="flex items-start gap-3 bg-blue-50 border border-blue-100 rounded-lg px-4 py-3 mb-7">
            <Info className="w-4 h-4 text-blue-500 mt-0.5 shrink-0" />
            <p className="text-xs text-blue-700 leading-relaxed">
              {step === "details"
                ? "We will send a one-time verification code to your email. Temporary or test email addresses are not accepted. After verification, wait for Admin approval; you will be notified via email upon status change."
                : `Enter the 6-digit code sent to ${form.email}. The code expires in 10 minutes.`}
            </p>
          </div>

          {step === "details" ? (
            <form onSubmit={handleSendOtp} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-primary mb-1.5">Owner Name</label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    name="ownerName"
                    value={form.ownerName}
                    onChange={handleChange}
                    placeholder="Jane Doe"
                    className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-200 text-sm text-primary placeholder-gray-400 outline-none focus:border-secondary focus:ring-2 focus:ring-secondary/20 transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-primary mb-1.5">Shop Name</label>
                <div className="relative">
                  <Store className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    name="shopName"
                    value={form.shopName}
                    onChange={handleChange}
                    placeholder="Acme Supplies Ltd."
                    className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-200 text-sm text-primary placeholder-gray-400 outline-none focus:border-secondary focus:ring-2 focus:ring-secondary/20 transition-all"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-primary mb-1.5">Email</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="email"
                      name="email"
                      value={form.email}
                      onChange={handleChange}
                      placeholder="jane@acme.com"
                      className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-200 text-sm text-primary placeholder-gray-400 outline-none focus:border-secondary focus:ring-2 focus:ring-secondary/20 transition-all"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-primary mb-1.5">Phone Number</label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="tel"
                      name="phone"
                      value={form.phone}
                      onChange={handleChange}
                      placeholder="+1 (555) 000-0000"
                      className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-200 text-sm text-primary placeholder-gray-400 outline-none focus:border-secondary focus:ring-2 focus:ring-secondary/20 transition-all"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-primary mb-1.5">Password</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="password"
                      name="password"
                      value={form.password}
                      onChange={handleChange}
                      placeholder="••••••••"
                      className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-200 text-sm text-primary placeholder-gray-400 outline-none focus:border-secondary focus:ring-2 focus:ring-secondary/20 transition-all"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-primary mb-1.5">Confirm Password</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="password"
                      name="confirmPassword"
                      value={form.confirmPassword}
                      onChange={handleChange}
                      placeholder="••••••••"
                      className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-200 text-sm text-primary placeholder-gray-400 outline-none focus:border-secondary focus:ring-2 focus:ring-secondary/20 transition-all"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-primary mb-1.5">Business Address</label>
                <textarea
                  name="address"
                  value={form.address}
                  onChange={handleChange}
                  placeholder="Enter your registered business address..."
                  rows={3}
                  className="w-full px-4 py-2.5 rounded-lg border border-gray-200 text-sm text-primary placeholder-gray-400 outline-none focus:border-secondary focus:ring-2 focus:ring-secondary/20 transition-all resize-none"
                />
              </div>

              <CloudflareTurnstile onToken={setCaptchaToken} resetKey={captchaKey} />

              <button
                type="submit"
                disabled={submitting}
                className="w-full flex items-center justify-center gap-2 bg-secondary hover:bg-secondary/90 disabled:opacity-60 text-white font-semibold py-2.5 rounded-lg transition-colors duration-200 cursor-pointer"
              >
                {submitting ? <Loader /> : <>Send Verification Code <ArrowRight className="w-4 h-4" /></>}
              </button>

              <p className="text-center text-xs text-gray-400">
                Already have an account?{" "}
                <Link to="/login" className="text-secondary hover:underline font-medium">Sign in</Link>
              </p>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-primary mb-1.5">
                  Verification Code
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                  placeholder="000000"
                  className="w-full px-4 py-2.5 rounded-lg border border-gray-200 text-center text-lg tracking-[0.4em] text-primary placeholder-gray-300 outline-none focus:border-secondary focus:ring-2 focus:ring-secondary/20 transition-all"
                />
              </div>

              <CloudflareTurnstile onToken={setCaptchaToken} resetKey={captchaKey} />

              <button
                type="submit"
                disabled={submitting}
                className="w-full flex items-center justify-center gap-2 bg-secondary hover:bg-secondary/90 disabled:opacity-60 text-white font-semibold py-2.5 rounded-lg transition-colors duration-200 cursor-pointer"
              >
                {submitting ? <Loader /> : <>Verify &amp; Submit Application <ArrowRight className="w-4 h-4" /></>}
              </button>

              <div className="flex items-center justify-between text-xs">
                <button
                  type="button"
                  onClick={() => { setStep("details"); setOtp(""); resetCaptcha(); }}
                  className="flex items-center gap-1 text-gray-500 hover:text-primary cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" /> Edit details
                </button>
                <button
                  type="button"
                  onClick={handleResend}
                  disabled={resendIn > 0 || submitting}
                  className="text-secondary font-medium hover:underline disabled:text-gray-400 disabled:no-underline cursor-pointer disabled:cursor-not-allowed"
                >
                  {resendIn > 0 ? `Resend in ${resendIn}s` : "Resend code"}
                </button>
              </div>
            </form>
          )}

        </div>
      </div>
    </div>
  );
};

export default VendorRegister;
