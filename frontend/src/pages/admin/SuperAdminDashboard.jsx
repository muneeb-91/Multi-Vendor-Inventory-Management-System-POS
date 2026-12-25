import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Store, CreditCard, TrendingUp, TrendingDown,
  Package, Users, ShoppingCart, ArrowRight, CheckCircle2, XCircle,
  DollarSign, Boxes,
} from "lucide-react";
import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid,
  BarChart, Bar, PieChart, Pie, Cell, Legend,
} from "recharts";
import { toast } from "react-toastify";
import Loader from "../../components/shared/Loader.jsx";
import { formatDate } from "../../utils/formatDate";
import { getAdminDashboardRequest } from "../../features/admin/adminAPI.js";
import { updateVendorStatusRequest } from "../../features/vendor/vendorAPI.js";

const fmt = (n) => "Rs " + Number(n || 0).toLocaleString("en-PK", { maximumFractionDigits: 0 });
const fmt2 = (n) => "Rs " + Number(n || 0).toLocaleString("en-PK", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const COLORS = ["#10B981", "#6366F1", "#F59E0B", "#EF4444", "#06B6D4", "#8B5CF6"];
const STATUS_COLORS = { completed: "#10B981", cancelled: "#EF4444", pending: "#F59E0B" };

const Stat = ({ label, value, hint, icon: Icon, iconBg, iconColor, trend }) => (
  <div className="bg-white border border-gray-100 rounded-xl p-5">
    <div className="flex items-start justify-between mb-3">
      <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${iconBg}`}>
        <Icon className={`w-5 h-5 ${iconColor}`} />
      </div>
      {trend !== undefined && (
        <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full ${trend >= 0 ? "bg-green-50 text-secondary" : "bg-red-50 text-red-500"}`}>
          {trend >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
          {Math.abs(trend)}%
        </span>
      )}
    </div>
    <p className="text-sm text-gray-500">{label}</p>
    <p className="text-2xl font-bold text-primary mt-1">{value}</p>
    {hint && <p className="text-xs text-gray-400 mt-2">{hint}</p>}
  </div>
);

const SuperAdminDashboard = () => {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState(null);

  const load = async () => {
    try {
      setLoading(true);
      const res = await getAdminDashboardRequest();
      setDashboard(res.dashboard);
    } catch (error) {
      toast.error(error?.response?.data?.error || "Failed to load dashboard.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await getAdminDashboardRequest();
        if (active) setDashboard(res.dashboard);
      } catch (error) {
        if (active) toast.error(error?.response?.data?.error || "Failed to load dashboard.");
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, []);

  const handleVendorStatus = async (id, status) => {
    try {
      setActionId(id + status);
      await updateVendorStatusRequest(id, status);
      toast.success(`Vendor ${status} successfully.`);
      await load();
    } catch (error) {
      toast.error(error?.response?.data?.error || "Action failed.");
    } finally {
      setActionId(null);
    }
  };

  const t = dashboard?.totals || {};
  const topVendorBars = useMemo(() => (dashboard?.topVendors || []).map((v) => ({
    name: (v.shopName || "Unknown").length > 12 ? (v.shopName || "Unknown").slice(0, 12) + "" : (v.shopName || "Unknown"),
    revenue: v.revenue || 0,
    orders: v.orders || 0,
  })), [dashboard]);

  if (loading) return <div className="py-16"><Loader className="text-gray-500" /></div>;
  if (!dashboard) return <div className="text-sm text-gray-400 py-10 text-center">No dashboard data.</div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-primary">Admin Overview</h1>
          <p className="text-sm text-gray-500 mt-0.5">Live platform metrics across all vendors and orders.</p>
        </div>
        <div className="flex items-center gap-2 text-xs text-gray-500 bg-white border border-gray-100 rounded-lg px-3 py-2">
          <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
          Live data · {formatDate(new Date())}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <Stat label="Total Revenue" value={fmt(t.totalRevenue)} hint={`This month ${fmt(t.monthRevenue)}`} icon={DollarSign} iconBg="bg-green-50" iconColor="text-secondary" trend={t.revenueGrowth} />
        <Stat label="Total Orders" value={t.orders} hint={`${t.todayOrders} today · ${t.completedOrders} completed`} icon={ShoppingCart} iconBg="bg-indigo-50" iconColor="text-indigo-500" />
        <Stat label="Active Vendors" value={t.activeVendors} hint={`${t.pendingVendors} pending approval`} icon={Store} iconBg="bg-blue-50" iconColor="text-blue-500" />
        <Stat label="Products Managed" value={t.products} hint={`${t.categories} categories · ${t.suppliers} suppliers`} icon={Package} iconBg="bg-purple-50" iconColor="text-purple-500" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <Stat label="Avg. Order Value" value={fmt2(t.avgOrderValue)} hint="Completed orders only" icon={CreditCard} iconBg="bg-amber-50" iconColor="text-amber-500" />
        <Stat label="Items Sold" value={Number(t.totalItemsSold || 0).toLocaleString()} hint="Across all vendors" icon={Boxes} iconBg="bg-cyan-50" iconColor="text-cyan-600" />
        <Stat label="Managers" value={t.managers} hint="Registered across vendors" icon={Users} iconBg="bg-rose-50" iconColor="text-rose-500" />
        <Stat label="Cancelled Orders" value={t.cancelledOrders} hint={`${t.orders ? ((t.cancelledOrders / t.orders) * 100).toFixed(1) : 0}% cancellation rate`} icon={XCircle} iconBg="bg-red-50" iconColor="text-red-500" />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <div className="xl:col-span-2 bg-white border border-gray-100 rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-semibold text-primary">Revenue & Orders (Last 7 Days)</h2>
              <p className="text-xs text-gray-400 mt-0.5">Platform-wide completed sales trend</p>
            </div>
            <span className="text-xs font-medium text-secondary bg-green-50 px-2.5 py-1 rounded-full">Live</span>
          </div>
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={dashboard.dailySales}>
              <defs>
                <linearGradient id="revG" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10B981" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
              <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: "#94A3B8" }} />
              <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: "#94A3B8" }} tickFormatter={(v) => v >= 1000 ? `${(v/1000).toFixed(0)}k` : v} />
              <Tooltip formatter={(v, n) => [n === "revenue" ? fmt2(v) : v, n === "revenue" ? "Revenue" : "Orders"]} contentStyle={{ borderRadius: 10, border: "1px solid #E2E8F0", fontSize: 12 }} />
              <Area type="monotone" dataKey="revenue" stroke="#10B981" strokeWidth={2.5} fill="url(#revG)" />
              <Area type="monotone" dataKey="orders" stroke="#6366F1" strokeWidth={2} fill="transparent" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white border border-gray-100 rounded-xl p-5">
          <h2 className="font-semibold text-primary mb-1">Order Status</h2>
          <p className="text-xs text-gray-400 mb-4">All-time order distribution</p>
          <div className="h-[220px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={dashboard.statusBreakdown} dataKey="value" nameKey="name" innerRadius={55} outerRadius={85} paddingAngle={4}>
                  {dashboard.statusBreakdown.map((entry) => (
                    <Cell key={entry.name} fill={STATUS_COLORS[entry.name] || "#94A3B8"} />
                  ))}
                </Pie>
                <Tooltip formatter={(v, n) => [v, n]} contentStyle={{ borderRadius: 10, border: "1px solid #E2E8F0", fontSize: 12 }} />
                <Legend verticalAlign="bottom" iconType="circle" wrapperStyle={{ fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 space-y-2">
            {(dashboard.paymentBreakdown || []).map((p, i) => (
              <div key={p.name} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ background: COLORS[i % COLORS.length] }}></span>
                  <span className="text-gray-600 capitalize">{p.name === "wallet" ? "Digital Wallet" : p.name}</span>
                </div>
                <span className="font-medium text-primary">{fmt2(p.value)}</span>
              </div>
            ))}
            {(!dashboard.paymentBreakdown || dashboard.paymentBreakdown.length === 0) && <p className="text-xs text-gray-400 text-center py-2">No payment data yet.</p>}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <div className="xl:col-span-2 bg-white border border-gray-100 rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-semibold text-primary">Top Vendors by Revenue</h2>
              <p className="text-xs text-gray-400 mt-0.5">Best performing stores on the platform</p>
            </div>
            <Link to="/admin/vendors" className="text-sm text-secondary hover:underline font-medium inline-flex items-center gap-1">View All <ArrowRight className="w-3.5 h-3.5" /></Link>
          </div>
          {topVendorBars.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={topVendorBars} barSize={36}>
                <CartesianGrid vertical={false} stroke="#F1F5F9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: "#64748B" }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: "#94A3B8" }} tickFormatter={(v) => v >= 1000 ? `${(v/1000).toFixed(0)}k` : v} />
                <Tooltip formatter={(v, n) => [n === "revenue" ? fmt2(v) : v, n === "revenue" ? "Revenue" : "Orders"]} contentStyle={{ borderRadius: 10, border: "1px solid #E2E8F0", fontSize: 12 }} />
                <Bar dataKey="revenue" radius={[8, 8, 0, 0]}>
                  {topVendorBars.map((_, i) => <Cell key={i} fill={i === 0 ? "#10B981" : i === 1 ? "#6366F1" : "#CBD5E1"} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[280px] flex items-center justify-center text-sm text-gray-400">No vendor revenue data yet.</div>
          )}
        </div>

        <div className="bg-white border border-gray-100 rounded-xl">
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
            <div>
              <h2 className="font-semibold text-primary">Pending Requests</h2>
              <p className="text-xs text-gray-400 mt-0.5">Vendors awaiting approval</p>
            </div>
            <span className="text-xs font-bold bg-amber-50 text-amber-600 px-2 py-1 rounded-full">{dashboard.pendingRequests.length}</span>
          </div>
          <div className="divide-y divide-gray-50 max-h-[320px] overflow-y-auto">
            {dashboard.pendingRequests.map((v) => (
              <div key={v._id} className="px-5 py-3.5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-primary truncate">{v.shopName}</p>
                    <p className="text-xs text-gray-400 truncate">{v.ownerName} · {formatDate(v.createdAt)}</p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button disabled={actionId === v._id + "active"} onClick={() => handleVendorStatus(v._id, "active")} className="p-1.5 rounded-md bg-green-50 text-green-600 hover:bg-green-100 cursor-pointer disabled:opacity-50" title="Approve">
                      <CheckCircle2 className="w-4 h-4" />
                    </button>
                    <button disabled={actionId === v._id + "rejected"} onClick={() => handleVendorStatus(v._id, "rejected")} className="p-1.5 rounded-md bg-red-50 text-red-500 hover:bg-red-100 cursor-pointer disabled:opacity-50" title="Reject">
                      <XCircle className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
            {dashboard.pendingRequests.length === 0 && (
              <div className="px-5 py-10 text-center">
                <CheckCircle2 className="w-8 h-8 text-green-200 mx-auto mb-2" />
                <p className="text-sm text-gray-400">No pending requests.</p>
              </div>
            )}
          </div>
          <div className="px-5 py-3 border-t border-gray-100">
            <Link to="/admin/vendor-requests" className="text-sm text-secondary hover:underline font-medium">Manage all requests</Link>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        <div className="bg-white border border-gray-100 rounded-xl overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
            <h2 className="font-semibold text-primary">Recent Vendors</h2>
            <Link to="/admin/vendors" className="text-sm text-secondary hover:underline font-medium">View All</Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-gray-400 uppercase tracking-wide bg-gray-50 border-b border-gray-100">
                  <th className="px-5 py-3 font-medium">Shop</th>
                  <th className="px-5 py-3 font-medium hidden sm:table-cell">Owner</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 font-medium hidden md:table-cell text-right">Joined</th>
                </tr>
              </thead>
              <tbody>
                {dashboard.recentVendors.map((v) => (
                  <tr key={v._id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center text-xs font-bold text-indigo-600 shrink-0">{(v.shopName || "?")[0]}</div>
                        <span className="font-medium text-primary">{v.shopName}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-gray-600 hidden sm:table-cell">{v.ownerName}</td>
                    <td className="px-5 py-3.5">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${v.status === "active" ? "bg-green-50 text-green-700 border-green-200" : v.status === "pending" ? "bg-amber-50 text-amber-700 border-amber-200" : v.status === "suspended" ? "bg-orange-50 text-orange-700 border-orange-200" : "bg-red-50 text-red-600 border-red-200"}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${v.status === "active" ? "bg-green-500" : v.status === "pending" ? "bg-amber-500" : v.status === "suspended" ? "bg-orange-500" : "bg-red-500"}`}></span>
                        <span className="capitalize">{v.status}</span>
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-gray-500 hidden md:table-cell text-right">{formatDate(v.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-white border border-gray-100 rounded-xl overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
            <h2 className="font-semibold text-primary">Recent Orders</h2>
            <Link to="/admin/orders" className="text-sm text-secondary hover:underline font-medium">View All</Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-gray-400 uppercase tracking-wide bg-gray-50 border-b border-gray-100">
                  <th className="px-5 py-3 font-medium">Order</th>
                  <th className="px-5 py-3 font-medium hidden sm:table-cell">Shop</th>
                  <th className="px-5 py-3 font-medium text-right">Amount</th>
                  <th className="px-5 py-3 font-medium text-right">Status</th>
                </tr>
              </thead>
              <tbody>
                {dashboard.recentOrders.map((o) => (
                  <tr key={o._id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                    <td className="px-5 py-3.5">
                      <p className="font-mono text-xs text-gray-600">{o.orderNumber}</p>
                      <p className="text-xs text-gray-400 mt-0.5">{formatDate(o.createdAt)}</p>
                    </td>
                    <td className="px-5 py-3.5 text-gray-600 hidden sm:table-cell">{o.store?.shopName || "-"}</td>
                    <td className="px-5 py-3.5 text-right font-semibold text-primary">{fmt2(o.grandTotal)}</td>
                    <td className="px-5 py-3.5 text-right">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${o.orderStatus === "completed" ? "bg-green-50 text-green-700" : "bg-red-50 text-red-600"}`}>
                        {o.orderStatus}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SuperAdminDashboard;
