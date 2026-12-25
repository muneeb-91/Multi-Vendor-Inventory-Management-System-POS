import { useEffect, useMemo, useState } from "react";
import { Link, useOutletContext } from "react-router-dom";
import { Store, MoreVertical, TrendingUp, Users, ShoppingCart } from "lucide-react";
import { toast } from "react-toastify";
import Loader from "../../components/shared/Loader.jsx";
import { formatDate } from "../../utils/formatDate";
import { getAdminVendorsRequest } from "../../features/admin/adminAPI.js";
import { updateVendorStatusRequest } from "../../features/vendor/vendorAPI.js";

const fmt = (n) => "Rs " + Number(n || 0).toLocaleString("en-PK", { maximumFractionDigits: 0 });

const statusBadge = {
  active: "bg-green-50 text-green-700 border-green-200",
  pending: "bg-amber-50 text-amber-700 border-amber-200",
  suspended: "bg-orange-50 text-orange-700 border-orange-200",
  rejected: "bg-red-50 text-red-600 border-red-200",
};
const dot = { active: "bg-green-500", pending: "bg-amber-500", suspended: "bg-orange-500", rejected: "bg-red-500" };

const VendorsDirectory = () => {
  const { globalSearch = "" } = useOutletContext() || {};
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("All");
  const [openMenu, setOpenMenu] = useState(null);
  const [actionId, setActionId] = useState(null);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await getAdminVendorsRequest();
        if (active) setVendors(res.vendors || []);
      } catch (error) {
        if (active) toast.error(error?.response?.data?.error || "Failed to load vendors.");
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, []);

  const handleStatus = async (id, status) => {
    try {
      setActionId(id + status);
      await updateVendorStatusRequest(id, status);
      toast.success(`Vendor ${status} successfully.`);
      setVendors((prev) => prev.map((v) => v._id === id ? { ...v, status } : v));
      setOpenMenu(null);
    } catch (error) {
      toast.error(error?.response?.data?.error || "Action failed.");
    } finally {
      setActionId(null);
    }
  };

  const counts = useMemo(() => ({
    All: vendors.length,
    active: vendors.filter((v) => v.status === "active").length,
    pending: vendors.filter((v) => v.status === "pending").length,
    suspended: vendors.filter((v) => v.status === "suspended").length,
    rejected: vendors.filter((v) => v.status === "rejected").length,
  }), [vendors]);

  const q = globalSearch.trim().toLowerCase();
  const filtered = vendors.filter((v) => {
    const matchesFilter = filter === "All" || v.status === filter;
    const matchesSearch = !q || [v.shopName, v.ownerName, v.phone, v.businessAddress, v.userId?.email].some((x) => String(x || "").toLowerCase().includes(q));
    return matchesFilter && matchesSearch;
  });

  const stats = useMemo(() => {
    const active = vendors.filter((v) => v.status === "active").length;
    const revenue = vendors.reduce((s, v) => s + (v.totalRevenue || 0), 0);
    const orders = vendors.reduce((s, v) => s + (v.totalOrders || 0), 0);
    return { active, revenue, orders };
  }, [vendors]);

  return (
    <div className="space-y-6" onClick={() => openMenu && setOpenMenu(null)}>
      <div>
        <h1 className="text-2xl font-bold text-primary">Vendors Directory</h1>
        <p className="text-sm text-gray-500 mt-0.5">Browse and manage all vendors registered on the platform.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-gray-100 rounded-xl px-5 py-4 flex items-center justify-between">
          <div><p className="text-sm text-gray-500">Active Vendors</p><p className="text-2xl font-bold text-primary mt-0.5">{stats.active}</p></div>
          <div className="w-10 h-10 rounded-lg bg-green-50 flex items-center justify-center"><Users className="w-5 h-5 text-secondary" /></div>
        </div>
        <div className="bg-white border border-gray-100 rounded-xl px-5 py-4 flex items-center justify-between">
          <div><p className="text-sm text-gray-500">Platform Revenue</p><p className="text-2xl font-bold text-primary mt-0.5">{fmt(stats.revenue)}</p></div>
          <div className="w-10 h-10 rounded-lg bg-indigo-50 flex items-center justify-center"><TrendingUp className="w-5 h-5 text-indigo-500" /></div>
        </div>
        <div className="bg-white border border-gray-100 rounded-xl px-5 py-4 flex items-center justify-between">
          <div><p className="text-sm text-gray-500">Total Orders</p><p className="text-2xl font-bold text-primary mt-0.5">{stats.orders}</p></div>
          <div className="w-10 h-10 rounded-lg bg-amber-50 flex items-center justify-center"><ShoppingCart className="w-5 h-5 text-amber-500" /></div>
        </div>
      </div>

      <div className="bg-white border border-gray-100 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div className="flex items-center gap-1.5 overflow-x-auto">
            {[
              ["All", "All"], ["active", "Active"], ["pending", "Pending"], ["suspended", "Suspended"], ["rejected", "Rejected"],
            ].map(([key, label]) => (
              <button key={key} onClick={() => setFilter(key)}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium cursor-pointer whitespace-nowrap transition-colors ${filter === key ? "bg-secondary text-white" : "text-gray-500 hover:bg-gray-100"}`}>
                {label} <span className={`ml-1 text-xs ${filter === key ? "text-green-100" : "text-gray-400"}`}>{counts[key]}</span>
              </button>
            ))}
          </div>
          <p className="text-xs text-gray-400">Use top search to filter vendors.</p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-gray-400 uppercase tracking-wide bg-gray-50 border-b border-gray-100">
                <th className="px-5 py-3 font-medium">Shop</th>
                <th className="px-5 py-3 font-medium hidden md:table-cell">Owner</th>
                <th className="px-5 py-3 font-medium hidden lg:table-cell">Products</th>
                <th className="px-5 py-3 font-medium hidden xl:table-cell">Revenue</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="px-5 py-3 font-medium hidden sm:table-cell">Joined</th>
                <th className="px-5 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((v) => (
                <tr key={v._id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg bg-indigo-50 flex items-center justify-center text-xs font-bold text-indigo-600 shrink-0">{(v.shopName || "?")[0]}</div>
                      <div className="min-w-0">
                        <p className="font-medium text-primary truncate">{v.shopName}</p>
                        <p className="text-xs text-gray-400 truncate">{v.userId?.email || "-"}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4 text-gray-600 hidden md:table-cell">
                    <p>{v.ownerName}</p>
                    <p className="text-xs text-gray-400">{v.phone || "-"}</p>
                  </td>
                  <td className="px-5 py-4 text-gray-600 hidden lg:table-cell">{v.productCount ?? 0}</td>
                  <td className="px-5 py-4 text-gray-700 font-medium hidden xl:table-cell">{fmt(v.totalRevenue || 0)}</td>
                  <td className="px-5 py-4">
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${statusBadge[v.status] || "bg-gray-50 text-gray-600 border-gray-200"}`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${dot[v.status] || "bg-gray-400"}`}></span>
                      <span className="capitalize">{v.status}</span>
                    </span>
                  </td>
                  <td className="px-5 py-4 text-gray-500 hidden sm:table-cell">{formatDate(v.createdAt)}</td>
                  <td className="px-5 py-4 text-right">
                    <div className="relative inline-block" onClick={(e) => e.stopPropagation()}>
                      <button onClick={() => setOpenMenu(openMenu === v._id ? null : v._id)} className="p-1.5 rounded-lg hover:bg-gray-100 cursor-pointer text-gray-400 hover:text-gray-600">
                        <MoreVertical className="w-4 h-4" />
                      </button>
                      {openMenu === v._id && (
                        <div className="absolute right-0 top-8 z-10 w-40 bg-white border border-gray-100 rounded-xl shadow-lg py-1 text-left">
                          <Link to={`/admin/vendors/${v._id}`} className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">View Details</Link>
                          {v.status !== "active" && <button disabled={actionId} onClick={() => handleStatus(v._id, "active")} className="w-full text-left px-4 py-2 text-sm text-green-700 hover:bg-green-50 cursor-pointer disabled:opacity-50">Activate</button>}
                          {v.status === "active" && <button disabled={actionId} onClick={() => handleStatus(v._id, "suspended")} className="w-full text-left px-4 py-2 text-sm text-orange-600 hover:bg-orange-50 cursor-pointer disabled:opacity-50">Suspend</button>}
                          {v.status !== "rejected" && <button disabled={actionId} onClick={() => handleStatus(v._id, "rejected")} className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 cursor-pointer disabled:opacity-50">Reject</button>}
                        </div>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {loading && <tr><td colSpan={7} className="py-10"><Loader className="text-gray-500" /></td></tr>}
              {!loading && filtered.length === 0 && (
                <tr><td colSpan={7} className="px-5 py-14 text-center"><Store className="w-8 h-8 text-gray-200 mx-auto mb-2" /><p className="text-sm text-gray-400">No vendors found.</p></td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default VendorsDirectory;
