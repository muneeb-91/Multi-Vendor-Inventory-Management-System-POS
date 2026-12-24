import { useState } from "react";
import { X, ShieldCheck, Eye, EyeOff, Loader2 } from "lucide-react";
import { toast } from "react-toastify";

import { verifyVendorPasswordRequest } from "../features/manager/managerAPI.js";

const VendorPasswordModal = ({ title, description, onVerified, onClose }) => {
  const [vendorPassword, setVendorPassword] = useState("");
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!vendorPassword) {
      setError("Vendor password is required.");
      return;
    }
    setError("");
    setLoading(true);
    try {
      await verifyVendorPasswordRequest(vendorPassword);
      await onVerified(vendorPassword);
    } catch (err) {
      const message = err.response?.data?.error || "Invalid vendor password.";
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md z-10">
        <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-secondary" />
            <h2 className="text-base font-semibold text-primary">
              {title || "Verify Vendor Password"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-600 cursor-pointer transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="px-6 py-5 space-y-3">
            <p className="text-sm text-gray-500">
              {description ||
                "Enter your vendor password to confirm your identity."}
            </p>
            <div>
              <label className="block text-sm font-medium text-primary mb-1.5">
                Vendor Password <span className="text-red-400">*</span>
              </label>
              <div className="relative">
                <input
                  type={show ? "text" : "password"}
                  value={vendorPassword}
                  onChange={(e) => {
                    setVendorPassword(e.target.value);
                    if (error) setError("");
                  }}
                  placeholder="••••••••"
                  className={`w-full px-3 py-2.5 pr-10 rounded-lg border text-sm text-primary placeholder-gray-400 outline-none focus:ring-2 transition-all ${
                    error
                      ? "border-red-300 bg-red-50 focus:border-red-400 focus:ring-red-200"
                      : "border-gray-200 focus:border-secondary focus:ring-secondary/20"
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShow((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer"
                >
                  {show ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
              {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-gray-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-gray-200 text-sm font-medium text-gray-600 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex items-center gap-2 px-5 py-2 bg-secondary hover:bg-secondary/90 disabled:opacity-60 text-white text-sm font-semibold rounded-lg cursor-pointer transition-colors"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              Confirm
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default VendorPasswordModal;
