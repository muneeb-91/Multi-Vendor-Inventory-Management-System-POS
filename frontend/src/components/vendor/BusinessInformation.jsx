import { useCallback, useEffect, useState } from "react";
import { Save, Loader2 } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import { getVendorProfileRequest, updateVendorProfileRequest } from "../../features/vendor/vendorAPI.js";
import { checkAuthRequest } from "../../features/auth/authAPI.js";
import { checkAuthSuccess } from "../../features/auth/authSlice.js";

const Field = ({ label, name, value, onChange, placeholder="", disabled=false }) => (
  <div>
    <label className="block text-sm font-medium text-primary mb-1.5">{label}</label>
    <input name={name} value={value} onChange={onChange} placeholder={placeholder} disabled={disabled}
      className={"w-full px-3 py-2.5 rounded-lg border border-gray-200 text-sm text-primary outline-none focus:border-secondary focus:ring-2 focus:ring-secondary/20 transition-all " + (disabled ? "bg-gray-50 text-gray-500 cursor-not-allowed" : "")} />
  </div>
);

const emptyForm = (user) => ({
  shopName: user?.shopName || "",
  ownerName: user?.ownerName || user?.name || "",
  email: user?.email || "",
  phone: user?.phone || "",
  businessAddress: user?.businessAddress || "",
  status: user?.status || "",
});

const BusinessInformation = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(() => emptyForm(user));

  const loadProfile = useCallback(async (showError = true) => {
    try {
      setLoading(true);
      // primary: dedicated vendor profile endpoint
      try {
        const res = await getVendorProfileRequest();
        const v = res?.vendor || {};
        setForm({
          shopName: v.shopName ?? "",
          ownerName: v.ownerName ?? "",
          email: v.email ?? user?.email ?? "",
          phone: v.phone ?? "",
          businessAddress: v.businessAddress ?? "",
          status: v.status ?? "",
        });
        return;
      } catch (e) {
        // fallback: refresh auth (works after backend restart / returns new fields)
        const authRes = await checkAuthRequest();
        const u = authRes?.user || {};
        const merged = {
          shopName: u.shopName ?? "",
          ownerName: u.ownerName ?? u.name ?? "",
          email: u.email ?? "",
          phone: u.phone ?? "",
          businessAddress: u.businessAddress ?? "",
          status: u.status ?? "",
        };
        setForm(merged);
        dispatch(checkAuthSuccess({ user: u }));
        const hasAny = merged.shopName || merged.ownerName || merged.phone || merged.businessAddress;
        if (!hasAny && showError) {
          const msg = e?.response?.data?.error || e?.response?.data?.message;
          toast.error(typeof msg === "string" ? msg : "Failed to load business information. Please restart backend.");
        }
      }
    } finally {
      setLoading(false);
    }
  }, [dispatch, user?.email]);

  useEffect(() => { loadProfile(true); }, [loadProfile]);

  const handleChange = (e) => setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSave = async (e) => {
    e.preventDefault();
    const payload = {
      shopName: form.shopName.trim(),
      ownerName: form.ownerName.trim(),
      phone: form.phone.trim(),
      businessAddress: form.businessAddress.trim(),
    };
    if (!payload.shopName || !payload.ownerName || !payload.phone || !payload.businessAddress) {
      toast.error("Shop name, owner name, phone, and business address are required.");
      return;
    }
    try {
      setSaving(true);
      const res = await updateVendorProfileRequest(payload);
      const v = res?.vendor || payload;
      const next = {
        shopName: v.shopName ?? payload.shopName,
        ownerName: v.ownerName ?? payload.ownerName,
        email: v.email ?? form.email,
        phone: v.phone ?? payload.phone,
        businessAddress: v.businessAddress ?? payload.businessAddress,
        status: v.status ?? form.status,
      };
      setForm(next);
      dispatch(checkAuthSuccess({ user: { ...(user || {}), ...next, name: next.ownerName, vendorId: user?.vendorId, role: user?.role || "vendor" } }));
      toast.success(res?.message || "Business information updated.");
    } catch (error) {
      const msg = error?.response?.data?.error || error?.response?.data?.message || error?.message;
      toast.error(typeof msg === "string" ? msg : "Failed to update business information. Please restart backend.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="flex items-center gap-2 text-sm text-gray-500 py-10"><Loader2 className="w-4 h-4 animate-spin" />Loading profile...</div>;
  }

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-primary">Business Information</h2>
        <p className="text-sm text-gray-500 mt-0.5">Update your real business details. Email and account status cannot be changed here.</p>
      </div>
      <hr className="border-gray-100" />

      <div className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="Shop Name" name="shopName" value={form.shopName} onChange={handleChange} placeholder="Shop name" />
          <Field label="Owner Name" name="ownerName" value={form.ownerName} onChange={handleChange} placeholder="Owner name" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="Email" name="email" value={form.email} onChange={handleChange} placeholder="Email" disabled />
          <Field label="Account Status" name="status" value={form.status} onChange={handleChange} disabled />
        </div>

        <Field label="Phone Number" name="phone" value={form.phone} onChange={handleChange} placeholder="Phone number" />

        <div>
          <label className="block text-sm font-medium text-primary mb-1.5">Business Address</label>
          <textarea name="businessAddress" value={form.businessAddress} onChange={handleChange} rows={3} placeholder="Business address"
            className="w-full px-3 py-2.5 rounded-lg border border-gray-200 text-sm text-primary outline-none focus:border-secondary focus:ring-2 focus:ring-secondary/20 transition-all resize-none" />
        </div>
      </div>

      <hr className="border-gray-100" />
      <div className="flex items-center justify-end gap-3">
        <button type="button" onClick={() => loadProfile(false)} className="px-4 py-2 rounded-lg border border-gray-200 text-sm font-medium text-gray-600 hover:bg-gray-50 cursor-pointer transition-colors">
          Reset
        </button>
        <button type="submit" disabled={saving} className="flex items-center gap-2 px-5 py-2 rounded-lg bg-secondary hover:bg-secondary/90 text-white text-sm font-semibold cursor-pointer transition-colors disabled:opacity-60">
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} {saving ? "Saving..." : "Save Changes"}
        </button>
      </div>
    </form>
  );
};

export default BusinessInformation;
