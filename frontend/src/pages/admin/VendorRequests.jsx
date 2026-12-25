import { useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { Hourglass, CheckCircle2, Store, Clock } from "lucide-react";
import { toast } from "react-toastify";
import Loader from "../../components/shared/Loader.jsx";
import { formatDate } from "../../utils/formatDate";
import { getAllVendorsRequest, updateVendorStatusRequest } from "../../features/vendor/vendorAPI.js";
import { getAdminVendorsRequest } from "../../features/admin/adminAPI.js";

const VendorRequests = () => {
  const { globalSearch = "" } = useOutletContext() || {};
  const [requests, setRequests] = useState([]);
  const [all, setAll] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState(null);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [pendingRes, allRes] = await Promise.all([getAllVendorsRequest(), getAdminVendorsRequest()]);
        if (!active) return;
        setRequests(pendingRes.vendorRequests || []);
        setAll(allRes.vendors || []);
      } catch (error) {
        if (active) toast.error(error?.response?.data?.error || "Failed to load requests.");
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, []);

  const handle = async (id, status) => {
    try {
      setActionId(id + status);
      await updateVendorStatusRequest(id, status);
      toast.success(`Vendor ${status} successfully.`);
      setRequests((prev) => prev.filter((r) => r._id !== id));
      setAll((prev) => prev.map((v) => v._id === id ? { ...v, status } : v));
    } catch (error) {
      toast.error(error?.response?.data?.error || "Action failed.");
    } finally {
      setActionId(null);
    }
  };

  const q = globalSearch.trim().toLowerCase();
  const filtered = requests.filter((r) => !q || [r.shopName, r.ownerName, r.phone, r.businessAddress, r.userId?.email].some((v) => String(v || "").toLowerCase().includes(q)));

  const recentApproved = all.filter((v) => v.status === "active").length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-primary">Vendor Requests</h1>
        <p className="text-sm text-gray-500 mt-0.5">Review and manage vendor onboarding applications.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-gray-100 rounded-xl px-5 py-4 flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-500">Pending Requests</p>
            <p className="text-2xl font-bold text-primary mt-0.5">{requests.length}</p>
          </div>
          <div className="w-10 h-10 rounded-lg bg-amber-50 flex items-center justify-center">
            <Hourglass className="w-5 h-5 text-amber-500" />
          </div>
        </div>
        <div className="bg-white border border-gray-100 rounded-xl px-5 py-4 flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-500">Total Vendors</p>
            <p className="text-2xl font-bold text-primary mt-0.5">{all.length}</p>
          </div>
          <div className="w-10 h-10 rounded-lg bg-indigo-50 flex items-center justify-center">
            <Store className="w-5 h-5 text-indigo-500" />
          </div>
        </div>
        <div className="bg-white border border-gray-100 rounded-xl px-5 py-4 flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-500">Active Vendors</p>
            <p className="text-2xl font-bold text-primary mt-0.5">{recentApproved}</p>
          </div>
          <div className="w-10 h-10 rounded-lg bg-green-50 flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5 text-secondary" />
          </div>
        </div>
      </div>

      <div className="bg-white border border-gray-100 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100">
          <p className="text-sm text-gray-500">Use the top search bar to filter requests.</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-gray-400 uppercase tracking-wide bg-gray-50 border-b border-gray-100">
                <th className="px-5 py-3 font-medium">Shop</th>
                <th className="px-5 py-3 font-medium hidden sm:table-cell">Owner</th>
                <th className="px-5 py-3 font-medium hidden lg:table-cell">Contact</th>
                <th className="px-5 py-3 font-medium hidden md:table-cell">Address</th>
                <th className="px-5 py-3 font-medium hidden md:table-cell">Requested</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="px-5 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((r) => (
                <tr key={r._id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center text-xs font-bold text-indigo-600 shrink-0">{(r.shopName || "?")[0]}</div>
                      <span className="font-medium text-primary">{r.shopName}</span>
                    </div>
                  </td>
                  <td className="px-5 py-4 text-gray-600 hidden sm:table-cell">{r.ownerName}</td>
                  <td className="px-5 py-4 hidden lg:table-cell">
                    <p className="text-gray-600">{r.userId?.email || "-"}</p>
                    <p className="text-gray-400 text-xs mt-0.5">{r.phone}</p>
                  </td>
                  <td className="px-5 py-4 text-gray-500 hidden md:table-cell max-w-[220px] truncate">{r.businessAddress}</td>
                  <td className="px-5 py-4 text-gray-500 hidden md:table-cell">{formatDate(r.createdAt)}</td>
                  <td className="px-5 py-4">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                      <Clock className="w-3 h-3" /> Pending
                    </span>
                  </td>
                  <td className="px-5 py-4 text-right">
                    <div className="inline-flex items-center gap-2">
                      <button disabled={actionId === r._id + "active"} onClick={() => handle(r._id, "active")} className="px-2.5 py-1.5 rounded-lg bg-green-50 text-green-700 text-xs font-semibold hover:bg-green-100 cursor-pointer disabled:opacity-50">Approve</button>
                      <button disabled={actionId === r._id + "rejected"} onClick={() => handle(r._id, "rejected")} className="px-2.5 py-1.5 rounded-lg bg-red-50 text-red-600 text-xs font-semibold hover:bg-red-100 cursor-pointer disabled:opacity-50">Reject</button>
                    </div>
                  </td>
                </tr>
              ))}
              {loading && <tr><td colSpan={7} className="py-10"><Loader className="text-gray-500" /></td></tr>}
              {!loading && filtered.length === 0 && (
                <tr><td colSpan={7} className="px-5 py-14 text-center text-sm text-gray-400">No pending vendor requests.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default VendorRequests;
