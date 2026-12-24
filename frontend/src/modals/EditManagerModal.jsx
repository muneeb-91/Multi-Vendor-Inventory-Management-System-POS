import { useState } from "react";
import {
  X,
  UserCog,
  User,
  Phone,
  Mail,
  Save,
  Lock,
  Eye,
  EyeOff,
  Copy,
} from "lucide-react";
import { useDispatch } from "react-redux";
import { toast } from "react-toastify";

import { validateEditManager } from "../utils/validations";
import {
  updateManagerStart,
  updateManagerSuccess,
  updateManagerFailure,
} from "../features/manager/managerSlice.js";
import {
  updateManagerRequest,
  revealManagerPasswordRequest,
} from "../features/manager/managerAPI.js";
import VendorPasswordModal from "./VendorPasswordModal.jsx";
import ForgotManagerPasswordFlow from "./ForgotManagerPasswordFlow.jsx";

const Field = ({
  label,
  name,
  type = "text",
  placeholder,
  icon: Icon,
  required,
  maxLength,
  showCounter,
  value,
  onChange,
  error,
}) => (
  <div>
    <label className="block text-sm font-medium text-primary mb-1.5">
      {label} {required && <span className="text-red-400">*</span>}
    </label>
    <div className="relative">
      <Icon className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
      <input
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        maxLength={maxLength}
        className={`w-full pl-9 pr-3 py-2.5 border rounded-lg text-sm text-primary placeholder-gray-400 outline-none focus:border-secondary focus:ring-2 focus:ring-secondary/20 transition-all ${
          error ? "border-red-300 bg-red-50" : "border-gray-200"
        }`}
      />
    </div>
    <div className="flex items-center justify-between mt-1">
      {error ? <p className="text-xs text-red-500">{error}</p> : <span />}
      {showCounter && maxLength && (
        <p
          className={`text-xs ml-auto ${
            value.length > maxLength - 3 ? "text-red-400" : "text-gray-400"
          }`}
        >
          {value.length}/{maxLength}
        </p>
      )}
    </div>
  </div>
);

// Props:
// manager  — the manager object being edited { _id, name, phone, userId: { email } }
// onClose  — function to close the modal

const EditManagerModal = ({ manager, onClose }) => {
  const [formData, setFormData] = useState({
    name: manager?.name?.trim() || "",
    phone: manager?.phone?.trim() || "",
    email: manager?.userId?.email?.trim() || "",
  });
  const [errors, setErrors] = useState({});
  const [revealedPassword, setRevealedPassword] = useState("");
  const [showVerifyModal, setShowVerifyModal] = useState(false);
  const [showForgotFlow, setShowForgotFlow] = useState(false);
  const dispatch = useDispatch();

  const handleVerifiedVendorPassword = async (vendorPassword) => {
    const res = await revealManagerPasswordRequest(manager._id, vendorPassword);
    setRevealedPassword(res.password);
    setShowVerifyModal(false);
    if (res.rotated) {
      toast.warning(res.message);
    } else {
      toast.success("Manager password revealed.");
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(revealedPassword);
      toast.success("Password copied.");
    } catch {
      toast.error("Unable to copy password.");
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const err = validateEditManager(formData);
    if (Object.keys(err).length) {
      setErrors(err);
      return;
    }
    setErrors({});
    try {
      dispatch(updateManagerStart());
      const res = await updateManagerRequest(manager._id, {
        name: formData.name.trim(),
        phone: formData.phone.trim(),
        email: formData.email.trim(),
      });
      dispatch(updateManagerSuccess(res.manager));
      toast.success("Manager updated successfully");
      onClose();
    } catch (error) {
      dispatch(updateManagerFailure());
      toast.error(error.response?.data?.error || "Something went wrong.");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/30 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md z-10">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <UserCog className="w-4 h-4 text-secondary" />
            <h2 className="text-base font-semibold text-primary">Edit Manager</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-600 cursor-pointer transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="px-6 py-5 space-y-4">
          <Field
            label="Manager Name"
            name="name"
            placeholder="e.g. John Smith"
            icon={User}
            required
            maxLength={50}
            showCounter
            value={formData.name}
            onChange={handleChange}
            error={errors.name}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field
              label="Phone Number"
              name="phone"
              placeholder="+1 (555) 000-0000"
              icon={Phone}
              required
              maxLength={15}
              showCounter
              value={formData.phone}
              onChange={handleChange}
              error={errors.phone}
            />
            <Field
              label="Email Address"
              name="email"
              type="email"
              placeholder="manager@shop.com"
              icon={Mail}
              required
              value={formData.email}
              onChange={handleChange}
              error={errors.email}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-primary mb-1.5">
              Manager Password
            </label>
            <div className="flex items-center gap-2 min-h-[42px] px-3 py-2 border border-gray-200 rounded-lg bg-gray-50">
              <Lock className="w-3.5 h-3.5 text-gray-400 shrink-0" />
              <span
                className={`flex-1 text-sm font-mono break-all ${
                  revealedPassword ? "text-primary select-all" : "text-gray-400"
                }`}
              >
                {revealedPassword || "Click Show Password to reveal"}
              </span>
              {revealedPassword ? (
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={handleCopy}
                    title="Copy password"
                    className="p-1.5 rounded-md text-gray-500 hover:bg-gray-200 cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setRevealedPassword("")}
                    className="flex items-center gap-1 px-2 py-1 text-xs font-medium text-secondary hover:bg-secondary/10 rounded-md cursor-pointer"
                  >
                    <EyeOff className="w-3.5 h-3.5" />
                    Hide
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowVerifyModal(true)}
                  className="flex items-center gap-1 px-2 py-1 text-xs font-medium text-secondary hover:bg-secondary/10 rounded-md cursor-pointer shrink-0"
                >
                  <Eye className="w-3.5 h-3.5" />
                  Show Password
                </button>
              )}
            </div>
            <div className="flex justify-end mt-1.5">
              <button
                type="button"
                onClick={() => setShowForgotFlow(true)}
                className="text-xs font-medium text-secondary hover:underline cursor-pointer"
              >
                Forgot Password?
              </button>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-gray-100">
          <button
            onClick={onClose}
            className="px-4 py-2 border border-gray-200 text-sm font-medium text-gray-600 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            className="flex items-center gap-2 px-5 py-2 bg-secondary hover:bg-secondary/90 text-white text-sm font-semibold rounded-lg cursor-pointer transition-colors"
          >
            <Save className="w-4 h-4" />
            Save Changes
          </button>
        </div>
      </div>

      {showVerifyModal && (
        <VendorPasswordModal
          title="Verify Vendor Password"
          description={`Enter your vendor password to view ${manager?.name || "this manager"}'s password.`}
          onVerified={handleVerifiedVendorPassword}
          onClose={() => setShowVerifyModal(false)}
        />
      )}

      {showForgotFlow && (
        <ForgotManagerPasswordFlow
          manager={manager}
          onClose={() => setShowForgotFlow(false)}
        />
      )}
    </div>
  );
};

export default EditManagerModal;
