import { useState } from "react";
import { X, KeyRound, Loader2 } from "lucide-react";
import { toast } from "react-toastify";

import PasswordField from "../components/vendor/PasswordField.jsx";
import { resetManagerPasswordRequest } from "../features/manager/managerAPI.js";

const ResetManagerPasswordModal = ({
  manager,
  vendorPassword,
  onSuccess,
  onClose,
}) => {
  const [form, setForm] = useState({
    newPassword: "",
    confirmPassword: "",
  });
  const [show, setShow] = useState({
    newPassword: false,
    confirmPassword: false,
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (error) setError("");
  };

  const toggleShow = (name) => {
    setShow((prev) => ({ ...prev, [name]: !prev[name] }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.newPassword) {
      setError("New password is required.");
      return;
    }
    if (form.newPassword.length < 8 || form.newPassword.length > 64) {
      setError("Password must be between 8 and 64 characters.");
      return;
    }
    if (!form.confirmPassword) {
      setError("Please confirm the new password.");
      return;
    }
    if (form.newPassword !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setError("");
    setLoading(true);
    try {
      const res = await resetManagerPasswordRequest(manager._id, {
        vendorPassword,
        newPassword: form.newPassword,
        confirmPassword: form.confirmPassword,
      });
      toast.success(res.message || "Manager password changed successfully.");
      if (onSuccess) onSuccess();
      onClose();
    } catch (err) {
      const message = err.response?.data?.error || "Something went wrong.";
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
            <KeyRound className="w-4 h-4 text-secondary" />
            <h2 className="text-base font-semibold text-primary">
              Change Manager Password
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
          <div className="px-6 py-5 space-y-4">
            <p className="text-sm text-gray-500">
              Set a new password for{" "}
              <span className="font-medium text-primary">
                {manager?.name || "this manager"}
              </span>
              .
            </p>
            <PasswordField
              label="New Password"
              name="newPassword"
              hint="Must be 8–64 characters."
              form={form}
              show={show}
              handleChange={handleChange}
              toggleShow={toggleShow}
            />
            <PasswordField
              label="Confirm New Password"
              name="confirmPassword"
              form={form}
              show={show}
              handleChange={handleChange}
              toggleShow={toggleShow}
            />
            {error && <p className="text-xs text-red-500">{error}</p>}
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
              Change Password
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ResetManagerPasswordModal;
