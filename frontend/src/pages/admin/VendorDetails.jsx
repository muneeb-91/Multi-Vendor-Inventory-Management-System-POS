import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  Mail, Phone, Package, ShoppingCart, DollarSign, ArrowLeft, Store, Users,
  TrendingUp, Calendar, MapPin, Layers, Truck, CheckCircle2, BarChart3,
} from "lucide-react";
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, Cell,
  PieChart, Pie, Legend,
} from "recharts";
import { toast } from "react-toastify";
import Loader from "../../components/shared/Loader.jsx";
import { formatDate } from "../../utils/formatDate";
import { getAdminVendorDetailsRequest } from "../../features/admin/adminAPI.js";
import { updateVendorStatusRequest } from "../../features/vendor/vendorAPI.js";

const fmt = (n) => "Rs " + Number(n || 0).toLocaleString("en-PK", { maximumFractionDigits: 0 });
const fmt2 = (n) => "Rs " + Number(n || 0).toLocaleString("en-PK", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const COLORS = ["#10B981", "#6366F1", "#F59E0B", "#EF4444", "#06B6D4", "#8B5CF6"];

const statusStyle = (status) => {
  if (status === "active") return "bg-green-50 text-green-700 border-green-200";
  if (status === "pending") return "bg-amber-50 text-amber-700 border-amber-200";
  if (status === "suspended") return "bg-orange-50 text-orange-700 border-orange-200";
  return "bg-red-50 text-red-600 border-red-200";
};

const Stat = ({ icon: Icon, iconBg, iconColor, label, value, hint }) => (
  <div className="bg-white border border-gray-100 rounded-xl p-5">
    <div className="flex items-center gap-3 mb-2">
      <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${iconBg}`}><Icon className={`w-4 h-4 ${iconColor}`} /></div>
      <p className="text-sm text-gray-500">{label}</p>
    </div>
    <p className="text-2xl font-bold text-primary">{value}</p>
    {hint && <p className="text-xs text-gray-400 mt-1">{hint}</p>}
  </div>
);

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

  const { vendor, stats, topProducts = [] } = data;
  const completionRate = stats.totalOrders ? ((stats.completedOrders / stats.totalOrders) * 100) : 0;
  const cancelled = Math.max(0, (stats.totalOrders || 0) - (stats.completedOrders || 0));

  const orderHealth = [
    { name: "Completed", value: stats.completedOrders || 0 },
    { name: "Other/Cancelled", value: cancelled },
  ].filter((d) => d.value > 0);

  const productBars = topProducts.slice(0, 6).map((p) => ({
    name: (p.productName || "Product").length > 14 ? p.productName.slice(0, 14) + "…" : p.productName,
    stock: p.stock || 0,
    price: p.sellingPrice || 0,
  }));

  const resourceMix = [
    { name: "Products", value: stats.products || 0 },
    { name: "Categories", value: stats.categories || 0 },
    { name: "Suppliers", value: stats.suppliers || 0 },
    { name: "Managers", value: stats.managers || 0 },
  ].filter((d) => d.value > 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 text-sm text-gray-400">
        <Link to="/admin/vendors" className="hover:text-secondary inline-flex items-center gap-1"><ArrowLeft className="w-3.5 h-3.5" /> Vendors</Link>
        <span>/</span>
        <span className="text-primary font-medium">Vendor Details</span>
      </div>

      <div className="bg-white border border-gray-100 rounded-xl p-5">
        <div className="flex flex-col xl:flex-row xl:items-start xl:justify-between gap-4">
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
              <div className="flex flex-wrap gap-x-4 gap-y-1 mt-3 text-sm text-gray-500">
                <span className="inline-flex items-center gap-1.5"><Mail className="w-3.5 h-3.5" />{vendor.userId?.email || "-"}</span>
                <span className="inline-flex items-center gap-1.5"><Phone className="w-3.5 h-3.5" />{vendor.phone || "-"}</span>
              </div>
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
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <Stat icon={DollarSign} iconBg="bg-green-50" iconColor="text-secondary" label="Total Revenue" value={fmt(stats.totalRevenue)} hint={`${fmt2(stats.avgOrderValue)} avg. order value`} />
        <Stat icon={ShoppingCart} iconBg="bg-indigo-50" iconColor="text-indigo-500" label="Total Orders" value={stats.totalOrders} hint={`${stats.completedOrders} completed`} />
        <Stat icon={CheckCircle2} iconBg="bg-emerald-50" iconColor="text-emerald-600" label="Order Completion" value={`${completionRate.toFixed(1)}%`} hint={`${cancelled} not completed`} />
        <Stat icon={Package} iconBg="bg-purple-50" iconColor="text-purple-500" label="Products" value={stats.products} hint={`${stats.categories} categories`} />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <Stat icon={Users} iconBg="bg-blue-50" iconColor="text-blue-500" label="Managers" value={stats.managers} hint="Team members under vendor" />
        <Stat icon={Truck} iconBg="bg-amber-50" iconColor="text-amber-500" label="Suppliers" value={stats.suppliers} hint="Registered suppliers" />
        <Stat icon={Layers} iconBg="bg-cyan-50" iconColor="text-cyan-600" label="Categories" value={stats.categories} hint="Product categories" />
        <Stat icon={Calendar} iconBg="bg-rose-50" iconColor="text-rose-500" label="Joined" value={formatDate(vendor.createdAt)} hint="Vendor registration date" />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <div className="bg-white border border-gray-100 rounded-xl p-5">
          <h2 className="font-semibold text-primary mb-4">Business Information</h2>
          <div className="space-y-4 text-sm">
            <div className="flex items-start gap-3"><Store className="w-4 h-4 text-gray-400 mt-0.5" /><div><p className="text-gray-400 text-xs">Shop Name</p><p className="text-primary font-medium">{vendor.shopName}</p></div></div>
            <div className="flex items-start gap-3"><Users className="w-4 h-4 text-gray-400 mt-0.5" /><div><p className="text-gray-400 text-xs">Owner</p><p className="text-primary font-medium">{vendor.ownerName || "-"}</p></div></div>
            <div className="flex items-start gap-3"><Mail className="w-4 h-4 text-gray-400 mt-0.5" /><div><p className="text-gray-400 text-xs">Email</p><p className="text-primary font-medium break-all">{vendor.userId?.email || "-"}</p></div></div>
            <div className="flex items-start gap-3"><Phone className="w-4 h-4 text-gray-400 mt-0.5" /><div><p className="text-gray-400 text-xs">Phone</p><p className="text-primary font-medium">{vendor.phone || "-"}</p></div></div>
            <div className="flex items-start gap-3"><MapPin className="w-4 h-4 text-gray-400 mt-0.5" /><div><p className="text-gray-400 text-xs">Address</p><p className="text-primary font-medium">{vendor.businessAddress || "-"}</p></div></div>
          </div>
        </div>

        <div className="bg-white border border-gray-100 rounded-xl p-5">
          <div className="flex items-center justify-between mb-1">
            <h2 className="font-semibold text-primary">Order Health</h2>
            <BarChart3 className="w-4 h-4 text-gray-400" />
          </div>
          <p className="text-xs text-gray-400 mb-4">Completion vs non-completed orders</p>
          <div className="h-[240px]">
            {orderHealth.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={orderHealth} dataKey="value" nameKey="name" innerRadius={60} outerRadius={88} paddingAngle={4}>
                    {orderHealth.map((entry, i) => <Cell key={entry.name} fill={i === 0 ? "#10B981" : "#F59E0B"} />)}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: 10, border: "1px solid #E2E8F0", fontSize: 12 }} />
                  <Legend verticalAlign="bottom" iconType="circle" wrapperStyle={{ fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
            ) : <div className="h-full flex items-center justify-center text-sm text-gray-400">No order data.</div>}
          </div>
        </div>

        <div className="bg-white border border-gray-100 rounded-xl p-5">
          <div className="flex items-center justify-between mb-1">
            <h2 className="font-semibold text-primary">Resource Mix</h2>
            <Layers className="w-4 h-4 text-gray-400" />
          </div>
          <p className="text-xs text-gray-400 mb-4">How this vendor's store is composed</p>
          <div className="h-[240px]">
            {resourceMix.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={resourceMix} dataKey="value" nameKey="name" outerRadius={88} paddingAngle={3}>
                    {resourceMix.map((entry, i) => <Cell key={entry.name} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: 10, border: "1px solid #E2E8F0", fontSize: 12 }} />
                  <Legend verticalAlign="bottom" iconType="circle" wrapperStyle={{ fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
            ) : <div className="h-full flex items-center justify-center text-sm text-gray-400">No resource data.</div>}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        <div className="bg-white border border-gray-100 rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-semibold text-primary">Top Products by Stock</h2>
              <p className="text-xs text-gray-400 mt-0.5">Highest-stock products in this store</p>
            </div>
          </div>
          {productBars.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={productBars} layout="vertical" margin={{ left: 10, right: 16 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#F1F5F9" />
                <XAxis type="number" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: "#94A3B8" }} />
                <YAxis type="category" dataKey="name" width={110} axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: "#64748B" }} />
                <Tooltip formatter={(v) => [v, "Stock"]} contentStyle={{ borderRadius: 10, border: "1px solid #E2E8F0", fontSize: 12 }} />
                <Bar dataKey="stock" fill="#6366F1" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : <div className="h-[280px] flex items-center justify-center text-sm text-gray-400">No products found.</div>}
        </div>

        <div className="bg-white border border-gray-100 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-secondary" />
            <div>
              <h2 className="font-semibold text-primary">Top Products</h2>
              <p className="text-xs text-gray-400 mt-0.5">Product snapshot for this vendor</p>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-gray-400 uppercase tracking-wide bg-gray-50 border-b border-gray-100">
                  <th className="px-5 py-3 font-medium">Product</th>
                  <th className="px-5 py-3 font-medium">Category</th>
                  <th className="px-5 py-3 font-medium text-right">Price</th>
                  <th className="px-5 py-3 font-medium text-right">Stock</th>
                </tr>
              </thead>
              <tbody>
                {topProducts.map((p) => (
                  <tr key={p._id} className="border-b border-gray-50">
                    <td className="px-5 py-3.5 font-medium text-primary">{p.productName}</td>
                    <td className="px-5 py-3.5 text-gray-500">{p.category?.name || "-"}</td>
                    <td className="px-5 py-3.5 text-right">{fmt2(p.sellingPrice)}</td>
                    <td className="px-5 py-3.5 text-right">{p.stock}</td>
                  </tr>
                ))}
                {topProducts.length === 0 && <tr><td colSpan={4} className="px-5 py-10 text-center text-sm text-gray-400">No products found.</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VendorDetails;
