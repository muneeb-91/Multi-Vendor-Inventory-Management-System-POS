import { useEffect, useState } from "react";
import { Mail, Lock, ArrowRight, Store, ShieldCheck, ArrowLeft } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import Loader from "../../components/shared/Loader.jsx";
import CloudflareTurnstile from "../../components/shared/CloudflareTurnstile.jsx";
import { validateLoginForm } from "../../utils/validations.js";
import {
  loginRequest,
  verifyLoginOtpRequest,
  resendOtpRequest,
} from "../../features/auth/authAPI.js";
import {
  loginStart,
  loginSuccess,
  loginFailure,
} from "../../features/auth/authSlice.js";

const Login = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const loginLoading = useSelector((state) => state.auth.loginLoading);

  const [step, setStep] = useState("credentials");
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [otp, setOtp] = useState("");
  const [captchaToken, setCaptchaToken] = useState("");
  const [captchaKey, setCaptchaKey] = useState(0);
  const [resendIn, setResendIn] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  const resetCaptcha = () => {
    setCaptchaToken("");
    setCaptchaKey((k) => k + 1);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const startCooldown = (seconds) => {
    setResendIn(Number(seconds) || 60);
  };

  const countdownActive = resendIn > 0;

  useEffect(() => {
    if (!countdownActive) return;
    const timer = setInterval(() => setResendIn((s) => (s > 0 ? s - 1 : 0)), 1000);
    return () => clearInterval(timer);
  }, [countdownActive]);

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!validateLoginForm(formData)) return;
    if (!captchaToken) {
      toast.error("Please complete the captcha verification.");
      return;
    }

    try {
      setSubmitting(true);
      dispatch(loginStart());
      const res = await loginRequest({ ...formData, captchaToken });
      resetCaptcha();

      if (res.otpRequired) {
        dispatch(loginFailure());
        setStep("otp");
        setOtp("");
        startCooldown(res.resendAfter);
        toast.success(res.message);
        return;
      }

      dispatch(loginSuccess({ user: res.user }));
      toast.success("Login Successful");
      navigate("/", { replace: true });
    } catch (error) {
      dispatch(loginFailure());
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
      dispatch(loginStart());
      const res = await verifyLoginOtpRequest({
        email: formData.email,
        otp,
        captchaToken,
      });
      dispatch(loginSuccess({ user: res.user }));
      toast.success("Login Successful");
      navigate("/", { replace: true });
    } catch (error) {
      dispatch(loginFailure());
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
        email: formData.email,
        purpose: "login",
        captchaToken,
      });
      startCooldown(res.resendAfter);
      resetCaptcha();
      toast.success(res.message);
    } catch (error) {
      resetCaptcha();
      toast.error(error.response?.data?.error || "Could not resend code.");
    } finally {
      setSubmitting(false);
    }
  };

  const busy = loginLoading || submitting;

  return (
    <div className="min-h-screen flex items-center justify-center bg-tertiary px-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-sm border border-gray-100 px-8 py-10">

        <div className="flex flex-col items-center mb-8">
          <div className="w-14 h-14 rounded-xl bg-tertiary border border-gray-200 flex items-center justify-center mb-4">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="text-secondary">
              <rect x="2" y="3" width="20" height="5" rx="1" />
              <path d="M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8" />
              <path d="M10 12h4" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-primary tracking-tight">StockFlow</h1>
          <p className="text-sm text-gray-500 mt-1">Sign in to manage your enterprise inventory.</p>
        </div>

        {step === "credentials" ? (
          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-primary mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="name@company.com"
                  className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-200 text-sm text-primary placeholder-gray-400 outline-none focus:border-secondary focus:ring-2 focus:ring-secondary/20 transition-all"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-sm font-medium text-primary">Password</label>
              </div>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-200 text-sm text-primary placeholder-gray-400 outline-none focus:border-secondary focus:ring-2 focus:ring-secondary/20 transition-all"
                />
              </div>
            </div>

            <CloudflareTurnstile onToken={setCaptchaToken} resetKey={captchaKey} />

            <button
              type="submit"
              disabled={busy}
              className="w-full flex items-center justify-center gap-2 text-white font-semibold py-2.5 rounded-lg transition-colors duration-200 cursor-pointer bg-secondary hover:bg-secondary/90 disabled:opacity-60"
            >
              {busy ? (
                <Loader />
              ) : (
                <>
                  Login to Dashboard
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>

            <div className="flex items-center gap-3 my-1">
              <hr className="flex-1 border-gray-200" />
              <span className="text-xs text-gray-400">New to StockFlow?</span>
              <hr className="flex-1 border-gray-200" />
            </div>

            <Link to={"/vendor-register"} className="w-full flex items-center justify-center gap-2 border border-gray-200 hover:bg-gray-50 text-primary font-medium py-2.5 rounded-lg transition-colors duration-200 cursor-pointer">
              <Store className="w-4 h-4 text-gray-500" />
              Register as Vendor
            </Link>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} className="space-y-5">
            <div className="flex items-start gap-3 bg-blue-50 border border-blue-100 rounded-lg px-4 py-3">
              <ShieldCheck className="w-4 h-4 text-blue-500 mt-0.5 shrink-0" />
              <p className="text-xs text-blue-700 leading-relaxed">
                We sent a 6-digit verification code to <strong>{formData.email}</strong>. Enter it below to finish signing in.
              </p>
            </div>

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
              disabled={busy}
              className="w-full flex items-center justify-center gap-2 text-white font-semibold py-2.5 rounded-lg transition-colors duration-200 cursor-pointer bg-secondary hover:bg-secondary/90 disabled:opacity-60"
            >
              {busy ? <Loader /> : <>Verify &amp; Login <ArrowRight className="w-4 h-4" /></>}
            </button>

            <div className="flex items-center justify-between text-xs">
              <button
                type="button"
                onClick={() => { setStep("credentials"); setOtp(""); resetCaptcha(); }}
                className="flex items-center gap-1 text-gray-500 hover:text-primary cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Back
              </button>
              <button
                type="button"
                onClick={handleResend}
                disabled={resendIn > 0 || busy}
                className="text-secondary font-medium hover:underline disabled:text-gray-400 disabled:no-underline cursor-pointer disabled:cursor-not-allowed"
              >
                {resendIn > 0 ? `Resend in ${resendIn}s` : "Resend code"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

export default Login;
