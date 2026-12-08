import { useEffect, useState } from "react";
import { Save, Loader2 } from "lucide-react";
import { useSelector } from "react-redux";
import { toast } from "react-toastify";

const Field = ({ label, name, value, onChange, placeholder="", disabled=false }) => (
  <div>
    <label className="block text-sm font-medium text-primary mb-1.5">{label}</label>
    <input name={name} value={value} onChange={onChange} placeholder={placeholder} disabled={disabled}
      className={"w-full px-3 py-2.5 rounded-lg border border-gray-200 text-sm text-primary outline-none focus:border-secondary focus:ring-2 focus:ring-secondary/20 transition-all " + (disabled ? "bg-gray-50 text-gray-500 cursor-not-allowed" : "")} />
  </div>
);

const BusinessInformation = () => {
  const { user } = useSelector((state) => state.auth);
  const [form, setForm] = useState({
    shopName: "",
    ownerName: "",
    email: "",
    phone: "",
    businessAddress: "",
    status: "",
  });

  useEffect(() => {
    if (user) {
      setForm({
        shopName: user?.shopName || "",
        ownerName: user?.ownerName || user.name || "",
        email: user?.email || "",
        phone: user?.phone || "",
        businessAddress: user?.businessAddress || "",
        status: user?.status || "",
      });
    }
  }, [user]);

  const handleChange = (e) => setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSave = (e) => {
    e.preventDefault();
    toast.info("Business profile update API is not available yet. Real account data is shown here.");
  };

  if (!user) {
    return <div className="flex items-center gap-2 text-sm text-gray-500 py-10"><Loader2 className="w-4 h-4 animate-spin" />Loading profile...</div>;
  }

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-primary">Business Information</h2>
        <p className="text-sm text-gray-500 mt-0.5">Your real vendor account details from registration.</p>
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
        <button type="button" onClick={() => setForm({ shopName: user.shopName || "", ownerName: user.ownerName || user.name || "", email: user.email || "", phone: user.phone || "", businessAddress: user.businessAddress || "", status: user.status || "" })} className="px-4 py-2 rounded-lg border border-gray-200 text-sm font-medium text-gray-600 hover:bg-gray-50 cursor-pointer transition-colors">
          Reset
        </button>
        <button type="submit" className="flex items-center gap-2 px-5 py-2 rounded-lg bg-secondary hover:bg-secondary/90 text-white text-sm font-semibold cursor-pointer transition-colors">
          <Save className="w-4 h-4" /> Save Changes
        </button>
      </div>
    </form>
  );
};

export default BusinessInformation;
