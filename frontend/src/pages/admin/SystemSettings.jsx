import { useState } from "react";
import { User, Lock, ShieldCheck } from "lucide-react";
import { useSelector } from "react-redux";
import { toast } from "react-toastify";
import { changeAdminPasswordRequest } from "../../features/admin/adminAPI.js";

const SystemSettings = () => {
  const { user } = useSelector((state) => state.auth);
  const [activeTab, setActiveTab] = useState("profile");
  const [pw, setPw] = useState({ currentPassword: "", newPassword: "", confirm: "" });
  const [saving, setSaving] = useState(false);

  const handlePassword = async (e) => {
    e.preventDefault();
    if (pw.newPassword !== pw.confirm) return toast.error("New passwords do not match.");
    if (pw.newPassword.length < 8) return toast.error("New password must be at least 8 characters.");
    try {
      setSaving(true);
      const res = await changeAdminPasswordRequest({ currentPassword: pw.currentPassword, newPassword: pw.newPassword });
      toast.success(res.message || "Password updated.");
      setPw({ currentPassword: "", newPassword: "", confirm: "" });
    } catch (error) {
      toast.error(error?.response?.data?.error || "Failed to update password.");
    } finally {
      setSaving(false);
    }
  };

  const menu = [
    { key: "profile", label: "Profile", icon: User },
    { key: "password", label: "Change Password", icon: Lock },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-primary">Settings</h1>
        <p className="text-sm text-gray-500 mt-0.5">Manage your admin account and security.</p>
      </div>

      <div className="flex flex-col lg:flex-row gap-5 items-start">
        <div className="w-full lg:w-56 shrink-0 bg-white border border-gray-100 rounded-xl overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-100">
            <p className="text-sm font-semibold text-primary">Account</p>
          </div>
          <nav className="p-2 space-y-0.5">
            {menu.map(({ key, label, icon: Icon }) => (
              <button key={key} onClick={() => setActiveTab(key)} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer text-left ${activeTab === key ? "bg-secondary/10 text-secondary" : "text-gray-600 hover:bg-gray-50"}`}>
                <Icon className="w-4 h-4 shrink-0" />{label}
              </button>
            ))}
          </nav>
        </div>

        <div className="flex-1 bg-white border border-gray-100 rounded-xl p-6 min-w-0">
          {activeTab === "profile" && (
            <div className="space-y-6 max-w-xl">
              <div>
                <h2 className="text-xl font-bold text-primary">Profile</h2>
                <p className="text-sm text-gray-500 mt-0.5">Your administrator account details.</p>
              </div>
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-full bg-primary flex items-center justify-center shrink-0">
                  <span className="text-white text-lg font-bold">AD</span>
                </div>
                <div>
                  <p className="font-semibold text-primary">{user?.name || "Administrator"}</p>
                  <p className="text-sm text-gray-500">{user?.email || "-"}</p>
                  <span className="inline-flex mt-2 items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-green-50 text-green-700 border border-green-200">
                    <ShieldCheck className="w-3 h-3" /> Admin
                  </span>
                </div>
              </div>
              <hr className="border-gray-100" />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-primary mb-1.5">Name</label>
                  <input value={user?.name || "Administrator"} readOnly className="w-full px-3 py-2.5 rounded-lg border border-gray-200 text-sm text-gray-600 bg-gray-50 outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-primary mb-1.5">Email</label>
                  <input value={user?.email || ""} readOnly className="w-full px-3 py-2.5 rounded-lg border border-gray-200 text-sm text-gray-600 bg-gray-50 outline-none" />
                </div>
              </div>
              <p className="text-xs text-gray-400">Admin profile details are managed by the system. Use Change Password to update credentials.</p>
            </div>
          )}

          {activeTab === "password" && (
            <form onSubmit={handlePassword} className="space-y-5 max-w-xl">
              <div>
                <h2 className="text-xl font-bold text-primary">Change Password</h2>
                <p className="text-sm text-gray-500 mt-0.5">Update your admin password securely.</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-primary mb-1.5">Current Password</label>
                <input type="password" value={pw.currentPassword} onChange={(e) => setPw((p) => ({ ...p, currentPassword: e.target.value }))} className="w-full px-3 py-2.5 rounded-lg border border-gray-200 text-sm text-primary outline-none focus:border-secondary focus:ring-2 focus:ring-secondary/20 transition-all" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-primary mb-1.5">New Password</label>
                <input type="password" value={pw.newPassword} onChange={(e) => setPw((p) => ({ ...p, newPassword: e.target.value }))} className="w-full px-3 py-2.5 rounded-lg border border-gray-200 text-sm text-primary outline-none focus:border-secondary focus:ring-2 focus:ring-secondary/20 transition-all" minLength={8} required />
                <p className="text-xs text-gray-400 mt-1">Minimum 8 characters.</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-primary mb-1.5">Confirm New Password</label>
                <input type="password" value={pw.confirm} onChange={(e) => setPw((p) => ({ ...p, confirm: e.target.value }))} className="w-full px-3 py-2.5 rounded-lg border border-gray-200 text-sm text-primary outline-none focus:border-secondary focus:ring-2 focus:ring-secondary/20 transition-all" minLength={8} required />
              </div>
              <div className="flex justify-end">
                <button type="submit" disabled={saving} className="bg-secondary hover:bg-secondary/90 text-white px-5 py-2.5 rounded-lg text-sm font-semibold cursor-pointer transition-colors disabled:opacity-60">
                  {saving ? "Updating..." : "Update Password"}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default SystemSettings;
