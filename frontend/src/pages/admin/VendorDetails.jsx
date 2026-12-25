import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Mail, Phone, Package, ShoppingCart, DollarSign, ArrowLeft, Store, Users, TrendingUp, Calendar, MapPin } from "lucide-react";
import { toast } from "react-toastify";
import Loader from "../../components/shared/Loader.jsx";
import { formatDate } from "../../utils/formatDate";
import { getAdminVendorDetailsRequest } from "../../features/admin/adminAPI.js";
import { updateVendorStatusRequest } from "../../features/vendor/vendorAPI.js";

const fmt = (n) => "Rs " + Number(n || 0).toLocaleString("en-PK", { maximumFractionDigits: 0 });
const fmt2 = (n) => "Rs " + Number(n || 0).toLocaleString("en-PK", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const statusStyle = (status) => {
  if (status === "active") return "bg-green-50 text-green-700 border-green-200";
  if (status === "pending") return "bg-amber-50 text-amber-700 border-amber-200";
  if (status === "suspended") return "bg-orange-50 text-orange-700 border-orange-200";
  return "bg-red-50 text-red-600 border-red-200";
};

const VendorDetails = () => {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  const load = async () => {
    try {
      setLoading(true);
      const res = await getAdminVendorDetailsRequest(id);
      setData(res);
    } catch (error) {
      toast.error(error?.response?.data?.error || "Failed to load vendor details.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        setLoading(true);
        const res = await getAdminVendorDetailsRequest(id);
        if (active) setData(res);
      } catch (error) {
        if (active) toast.error(error?.response?.data?.error || "Failed to load vendor details.");
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, [id]);

  const changeStatus = async (status) => {
    try {
      setActionLoading(true);
      await updateVendorStatusRequest(id, status);
      toast.success(`Vendor ${status} successfully.`);
      await load();
    } catch (error) {
      toast.error(error?.response?.data?.error || "Action failed.");
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) return <div className="py-16"><Loader className="text-gray-500" /></div>;
  if (!data?.vendor) return <div className="text-sm text-gray-400 py-10 text-center">Vendor not found.</div>;

  const { vendor, stats, recentOrders, topProducts } = data;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 text-sm text-gray-400">
        <Link to="/admin/vendors" className="hover:text-secondary inline-flex items-center gap-1"><ArrowLeft className="w-3.5 h-3.5" /> Vendors</Link>
        <span>/</span>
        <span className="text-primary font-medium">Vendor Details</span>
      </div>

      <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
        <div className="flex items-start gap-4">
          <div className="w-14 h-14 rounded-xl bg-indigo-50 flex items-center justify-center shrink-0">
            <span className="text-indigo-600 text-xl font-bold">{(vendor.shopName || "?")[0]}</span>
          </div>
          <div>
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="text-2xl font-bold text-primary">{vendor.shopName}</h1>
              <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${statusStyle(vendor.status)}`}>
                <span className="capitalize">{vendor.status}</span>
              </span>
            </div>
            <p className="text-sm text-gray-500 mt-1">{vendor.ownerName} · Joined {formatDate(vendor.createdAt)}</p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {vendor.status !== "active" && (
            <button disabled={actionLoading} onClick={() => changeStatus("active")} className="px-4 py-2 rounded-lg bg-green-50 text-green-700 text-sm font-semibold hover:bg-green-100 cursor-pointer disabled:opacity-50">Approve / Activate</button>
          )}
          {vendor.status === "active" && (
            <button disabled={actionLoading} onClick={() => changeStatus("suspended")} className="px-4 py-2 rounded-lg bg-orange-50 text-orange-700 text-sm font-semibold hover:bg-orange-100 cursor-pointer disabled:opacity-50">Suspend</button>
          )}
          {vendor.status !== "rejected" && vendor.status !== "pending" && (
            <button disabled={actionLoading} onClick={() => changeStatus("rejected")} className="px-4 py-2 rounded-lg bg-red-50 text-red-600 text-sm font-semibold hover:bg-red-100 cursor-pointer disabled:opacity-50">Reject</button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white border border-gray-100 rounded-xl p-5">
          <div className="flex items-center gap-3 mb-2"><div className="w-9 h-9 rounded-lg bg-green-50 flex items-center justify-center"><DollarSign className="w-4 h-4 text-secondary" /></div><p className="text-sm text-gray-500">Total Revenue</p></div>
          <p className="text-2xl font-bold text-primary">{fmt(stats.totalRevenue)}</p>
          <p className="text-xs text-gray-400 mt-1">{fmt2(stats.avgOrderValue)} avg. order</p>
        </div>
        <div className="bg-white border border-gray-100 rounded-xl p-5">
          <div className="flex items-center gap-3 mb-2"><div className="w-9 h-9 rounded-lg bg-indigo-50 flex items-center justify-center"><ShoppingCart className="w-4 h-4 text-indigo-500" /></div><p className="text-sm text-gray-500">Orders</p></div>
          <p className="text-2xl font-bold text-primary">{stats.totalOrders}</p>
          <p className="text-xs text-gray-400 mt-1">{stats.completedOrders} completed</p>
        </div>
        <div className="bg-white border border-gray-100 rounded-xl p-5">
          <div className="flex items-center gap-3 mb-2"><div className="w-9 h-9 rounded-lg bg-purple-50 flex items-center justify-center"><Package className="w-4 h-4 text-purple-500" /></div><p className="text-sm text-gray-500">Products</p></div>
          <p className="text-2xl font-bold text-primary">{stats.products}</p>
          <p className="text-xs text-gray-400 mt-1">{stats.categories} categories</p>
        </div>
        <div className="bg-white border border-gray-100 rounded-xl p-5">
          <div className="flex items-center gap-3 mb-2"><div className="w-9 h-9 rounded-lg bg-blue-50 flex items-center justify-center"><Users className="w-4 h-4 text-blue-500" /></div><p className="text-sm text-gray-500">Team</p></div>
          <p className="text-2xl font-bold text-primary">{stats.managers}</p>
          <p className="text-xs text-gray-400 mt-1">{stats.suppliers} suppliers</p>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <div className="bg-white border border-gray-100 rounded-xl p-5">
          <h2 className="font-semibold text-primary mb-4">Business Information</h2>
          <div className="space-y-4 text-sm">
            <div className="flex items-start gap-3"><Store className="w-4 h-4 text-gray-400 mt-0.5" /><div><p className="text-gray-400 text-xs">Shop Name</p><p className="text-primary font-medium">{vendor.shopName}</p></div></div>
            <div className="flex items-start gap-3"><Mail className="w-4 h-4 text-gray-400 mt-0.5" /><div><p className="text-gray-400 text-xs">Email</p><p className="text-primary font-medium break-all">{vendor.userId?.email || "-"}</p></div></div>
            <div className="flex items-start gap-3"><Phone className="w-4 h-4 text-gray-400 mt-0.5" /><div><p className="text-gray-400 text-xs">Phone</p><p className="text-primary font-medium">{vendor.phone || "-"}</p></div></div>
            <div className="flex items-start gap-3"><MapPin className="w-4 h-4 text-gray-400 mt-0.5" /><div><p className="text-gray-400 text-xs">Address</p><p className="text-primary font-medium">{vendor.businessAddress || "-"}</p></div></div>
            <div className="flex items-start gap-3"><Calendar className="w-4 h-4 text-gray-400 mt-0.5" /><div><p className="text-gray-400 text-xs">Registered</p><p className="text-primary font-medium">{formatDate(vendor.createdAt)}</p></div></div>
          </div>
        </div>

        <div className="xl:col-span-2 bg-white border border-gray-100 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100">
            <h2 className="font-semibold text-primary">Recent Orders</h2>
            <p className="text-xs text-gray-400 mt-0.5">Latest transactions for this vendor</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-gray-400 uppercase tracking-wide bg-gray-50 border-b border-gray-100">
                  <th className="px-5 py-3 font-medium">Order</th>
                  <th className="px-5 py-3 font-medium hidden sm:table-cell">Date</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 font-medium text-right">Amount</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.map((o) => (
                  <tr key={o._id} className="border-b border-gray-50">
                    <td className="px-5 py-3.5 font-mono text-xs text-gray-600">{o.orderNumber}</td>
                    <td className="px-5 py-3.5 text-gray-500 hidden sm:table-cell">{formatDate(o.createdAt)}</td>
                    <td className="px-5 py-3.5">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${o.orderStatus === "completed" ? "bg-green-50 text-green-700" : "bg-red-50 text-red-600"}`}>{o.orderStatus}</span>
                    </td>
                    <td className="px-5 py-3.5 text-right font-semibold text-primary">{fmt2(o.grandTotal)}</td>
                  </tr>
                ))}
                {recentOrders.length === 0 && <tr><td colSpan={4} className="px-5 py-10 text-center text-sm text-gray-400">No orders yet.</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="bg-white border border-gray-100 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100 flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-secondary" />
          <h2 className="font-semibold text-primary">Top Products</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-gray-400 uppercase tracking-wide bg-gray-50 border-b border-gray-100">
                <th className="px-5 py-3 font-medium">Product</th>
                <th className="px-5 py-3 font-medium">Category</th>
                <th className="px-5 py-3 font-medium text-right">Price</th>
                <th className="px-5 py-3 font-medium text-right">Stock</th>
                <th className="px-5 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {topProducts.map((p) => (
                <tr key={p._id} className="border-b border-gray-50">
                  <td className="px-5 py-3.5 font-medium text-primary">{p.productName}</td>
                  <td className="px-5 py-3.5 text-gray-500">{p.category?.name || "-"}</td>
                  <td className="px-5 py-3.5 text-right">{fmt2(p.sellingPrice)}</td>
                  <td className="px-5 py-3.5 text-right">{p.stock}</td>
                  <td className="px-5 py-3.5">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${p.status === "active" ? "bg-green-50 text-green-700" : "bg-gray-100 text-gray-600"}`}>{p.status}</span>
                  </td>
                </tr>
              ))}
              {topProducts.length === 0 && <tr><td colSpan={5} className="px-5 py-10 text-center text-sm text-gray-400">No products found.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default VendorDetails;
