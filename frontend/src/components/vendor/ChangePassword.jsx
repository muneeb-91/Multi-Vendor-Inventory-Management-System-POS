import { useState } from "react";
import { Save, Loader2 } from "lucide-react";
import { toast } from "react-toastify";
import PasswordField from "./PasswordField";
import { changeVendorPasswordRequest } from "../../features/vendor/vendorAPI.js";

const ChangePassword = () => {
  const [form, setForm] = useState({ current: "", newPass: "", confirm: "" });
  const [show, setShow] = useState({ current: false, newPass: false, confirm: false });
  const [saving, setSaving] = useState(false);

  const handleChange = (e) => setForm((p) => ({ ...p, [e.target.name]: e.target.value }));
  const toggleShow = (k) => setShow((p) => ({ ...p, [k]: !p[k] }));

  const strength = (() => {
    const p = form.newPass;
    if (!p) return null;
    if (p.length < 6) return { label: "Weak", color: "bg-red-400", text: "text-red-500", w: "w-1/4" };
    if (p.length < 10) return { label: "Fair", color: "bg-amber-400", text: "text-amber-500", w: "w-2/4" };
    if (/[A-Z]/.test(p) && /[0-9]/.test(p) && /[^a-zA-Z0-9]/.test(p)) return { label: "Strong", color: "bg-secondary", text: "text-secondary", w: "w-full" };
    return { label: "Good", color: "bg-blue-400", text: "text-blue-500", w: "w-3/4" };
  })();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.current || !form.newPass || !form.confirm) return toast.error("Please fill all password fields.");
    if (form.newPass.length < 8) return toast.error("New password must be at least 8 characters.");
    if (form.newPass !== form.confirm) return toast.error("Passwords do not match.");
    try {
      setSaving(true);
      const res = await changeVendorPasswordRequest({
        currentPassword: form.current,
        newPassword: form.newPass,
      });
      toast.success(res?.message || "Password updated successfully.");
      setForm({ current: "", newPass: "", confirm: "" });
    } catch (error) {
      const msg = error?.response?.data?.error || error?.response?.data?.message || error?.message;
      toast.error(typeof msg === "string" ? msg : "Failed to update password.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-primary">Change Password</h2>
        <p className="text-sm text-gray-500 mt-0.5">Ensure your account is using a long, random password to stay secure.</p>
      </div>
      <hr className="border-gray-100" />

      <div className="space-y-4 max-w-md">
        <PasswordField label="Current Password" name="current" form={form} show={show} handleChange={handleChange} toggleShow={toggleShow} />
        <PasswordField label="New Password" name="newPass" hint="Minimum 8 characters, including letters and numbers." form={form} show={show} handleChange={handleChange} toggleShow={toggleShow} />
        {strength && (
          <div className="space-y-1">
            <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
              <div className={`h-full rounded-full transition-all duration-300 ${strength.color} ${strength.w}`} />
            </div>
            <p className={`text-xs font-medium ${strength.text}`}>{strength.label}</p>
          </div>
        )}
        <PasswordField label="Confirm New Password" name="confirm" form={form} show={show} handleChange={handleChange} toggleShow={toggleShow} />
        {form.confirm && form.newPass !== form.confirm && (<p className="text-xs text-red-500 -mt-2">Passwords do not match.</p>)}
      </div>

      <hr className="border-gray-100" />
      <div className="flex justify-end">
        <button type="submit" disabled={saving} className="flex items-center gap-2 px-5 py-2 rounded-lg bg-secondary hover:bg-secondary/90 text-white text-sm font-semibold cursor-pointer transition-colors disabled:opacity-60">
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} {saving ? "Updating..." : "Update Password"}
        </button>
      </div>
    </form>
  );
};

export default ChangePassword;
