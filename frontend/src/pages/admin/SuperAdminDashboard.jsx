import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Store, CreditCard, TrendingUp, TrendingDown,
  Package, Users, ShoppingCart, CheckCircle2, XCircle,
  DollarSign, Boxes, CalendarRange,
} from "lucide-react";
import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid,
  BarChart, Bar, PieChart, Pie, Cell, Legend,
} from "recharts";
import { toast } from "react-toastify";
import Loader from "../../components/shared/Loader.jsx";
import { formatDate } from "../../utils/formatDate";
import { getAdminDashboardRequest, getAdminAnalyticsRequest } from "../../features/admin/adminAPI.js";
import { updateVendorStatusRequest } from "../../features/vendor/vendorAPI.js";

const fmt = (n) => "Rs " + Number(n || 0).toLocaleString("en-PK", { maximumFractionDigits: 0 });
const fmt2 = (n) => "Rs " + Number(n || 0).toLocaleString("en-PK", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const COLORS = ["#10B981", "#6366F1", "#F59E0B", "#EF4444", "#06B6D4", "#8B5CF6"];
const STATUS_COLORS = { completed: "#10B981", cancelled: "#EF4444", pending: "#F59E0B" };

const toISO = (d) => d.toISOString().slice(0, 10);
const presetRange = (days) => {
  const to = new Date();
  const from = new Date();
  from.setDate(to.getDate() - (days - 1));
  return { from: toISO(from), to: toISO(to) };
};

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
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [rangeLoading, setRangeLoading] = useState(false);
  const [actionId, setActionId] = useState(null);
  const [preset, setPreset] = useState("30");
  const [from, setFrom] = useState(presetRange(30).from);
  const [to, setTo] = useState(presetRange(30).to);

  const load = async (range = { from, to }) => {
    try {
      setRangeLoading(true);
      const [dashRes, anaRes] = await Promise.all([
        getAdminDashboardRequest(),
        getAdminAnalyticsRequest(range),
      ]);
      setDashboard(dashRes.dashboard);
      setAnalytics(anaRes.analytics);
    } catch (error) {
      toast.error(error?.response?.data?.error || "Failed to load dashboard.");
    } finally {
      setLoading(false);
      setRangeLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    const init = presetRange(30);
    (async () => {
      try {
        const [dashRes, anaRes] = await Promise.all([
          getAdminDashboardRequest(),
          getAdminAnalyticsRequest(init),
        ]);
        if (!active) return;
        setDashboard(dashRes.dashboard);
        setAnalytics(anaRes.analytics);
      } catch (error) {
        if (active) toast.error(error?.response?.data?.error || "Failed to load dashboard.");
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, []);

  const applyPreset = (days) => {
    const r = presetRange(days);
    setPreset(String(days));
    setFrom(r.from);
    setTo(r.to);
    load(r);
  };

  const applyCustom = () => {
    if (!from || !to) return toast.error("Select both From and To dates.");
    if (from > to) return toast.error("From date cannot be after To date.");
    setPreset("custom");
    load({ from, to });
  };

  const handleVendorStatus = async (id, status) => {
    try {
      setActionId(id + status);
      await updateVendorStatusRequest(id, status);
      toast.success(`Vendor ${status} successfully.`);
      await load({ from, to });
    } catch (error) {
      toast.error(error?.response?.data?.error || "Action failed.");
    } finally {
      setActionId(null);
    }
  };

  const t = dashboard?.totals || {};
  const a = analytics?.totals || {};
  const topVendorBars = useMemo(() => (dashboard?.topVendors || []).map((v) => ({
    name: (v.shopName || "Unknown").length > 12 ? (v.shopName || "Unknown").slice(0, 12) + "…" : (v.shopName || "Unknown"),
    revenue: v.revenue || 0,
    orders: v.orders || 0,
  })), [dashboard]);

  const salesSeries = analytics?.dailySales || dashboard?.dailySales || [];

  if (loading) return <div className="py-16"><Loader className="text-gray-500" /></div>;
  if (!dashboard) return <div className="text-sm text-gray-400 py-10 text-center">No dashboard data.</div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-col xl:flex-row xl:items-end xl:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-primary">Admin Overview</h1>
          <p className="text-sm text-gray-500 mt-0.5">Platform metrics across all vendors for the selected period.</p>
        </div>
        <div className="bg-white border border-gray-100 rounded-xl p-3 flex flex-col sm:flex-row sm:items-end gap-3">
          <div className="flex items-center gap-2">
            {["7", "30", "90"].map((d) => (
              <button key={d} onClick={() => applyPreset(Number(d))}
                className={`px-3 py-2 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${preset === d ? "bg-secondary text-white" : "bg-gray-50 text-gray-600 hover:bg-gray-100"}`}>
                {d}D
              </button>
            ))}
          </div>
          <div className="flex items-end gap-2">
            <label className="block">
              <span className="text-[11px] text-gray-400 font-medium">From</span>
              <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="mt-1 block border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-700 bg-white" />
            </label>
            <label className="block">
              <span className="text-[11px] text-gray-400 font-medium">To</span>
              <input type="date" value={to} onChange={(e) => setTo(e.target.value)} className="mt-1 block border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-700 bg-white" />
            </label>
            <button onClick={applyCustom} className="px-4 py-2 rounded-lg bg-primary text-white text-sm font-semibold hover:bg-primary/90 cursor-pointer">Apply</button>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 text-xs text-gray-500">
        <CalendarRange className="w-4 h-4 text-secondary" />
        <span>Showing data: <span className="font-semibold text-primary">{formatDate(from)} - {formatDate(to)}</span></span>
        {rangeLoading && <span className="text-secondary">(updating...)</span>}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <Stat label="Revenue (Selected Period)" value={fmt(a.revenue ?? t.totalRevenue)} hint={`All-time ${fmt(t.totalRevenue)}`} icon={DollarSign} iconBg="bg-green-50" iconColor="text-secondary" trend={t.revenueGrowth} />
        <Stat label="Total Orders (Selected Period)" value={a.orders ?? t.orders} hint={`All-time ${t.orders || 0} orders`} icon={ShoppingCart} iconBg="bg-indigo-50" iconColor="text-indigo-500" />
        <Stat label="Active Vendors" value={t.activeVendors} hint={`${t.pendingVendors} pending approval`} icon={Store} iconBg="bg-blue-50" iconColor="text-blue-500" />
        <Stat label="Products Managed" value={t.products} hint={`${t.categories} categories · ${t.suppliers} suppliers`} icon={Package} iconBg="bg-purple-50" iconColor="text-purple-500" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <Stat label="Avg. Order Value (Period)" value={fmt2(a.avgOrderValue ?? t.avgOrderValue)} hint="Completed orders in period" icon={CreditCard} iconBg="bg-amber-50" iconColor="text-amber-500" />
        <Stat label="Completed Orders (Period)" value={a.completedOrders ?? t.completedOrders} hint="Successful sales in period" icon={CheckCircle2} iconBg="bg-cyan-50" iconColor="text-cyan-600" />
        <Stat label="Items Sold (Period)" value={Number(a.itemsSold || 0).toLocaleString()} hint="Units sold in selected period" icon={Boxes} iconBg="bg-rose-50" iconColor="text-rose-500" />
        <Stat label="Managers" value={t.managers} hint="Registered across vendors" icon={Users} iconBg="bg-violet-50" iconColor="text-violet-500" />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <div className="xl:col-span-2 bg-white border border-gray-100 rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-semibold text-primary">Revenue & Orders Trend</h2>
              <p className="text-xs text-gray-400 mt-0.5">Performance for the selected date range</p>
            </div>
            <span className="text-xs font-medium text-gray-500 bg-gray-50 px-2.5 py-1 rounded-full">{formatDate(from)} - {formatDate(to)}</span>
          </div>
          <ResponsiveContainer width="100%" height={290}>
            <AreaChart data={salesSeries}>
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
          <p className="text-xs text-gray-400 mb-4">Distribution in selected period</p>
          <div className="h-[220px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={analytics?.statusBreakdown || dashboard?.statusBreakdown || []} dataKey="value" nameKey="name" innerRadius={55} outerRadius={85} paddingAngle={4}>
                  {(analytics?.statusBreakdown || dashboard?.statusBreakdown || []).map((entry) => (
                    <Cell key={entry.name} fill={STATUS_COLORS[entry.name] || "#94A3B8"} />
                  ))}
                </Pie>
                <Tooltip formatter={(v, n) => [v, n]} contentStyle={{ borderRadius: 10, border: "1px solid #E2E8F0", fontSize: 12 }} />
                <Legend verticalAlign="bottom" iconType="circle" wrapperStyle={{ fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 space-y-2">
            {(analytics?.paymentBreakdown || dashboard?.paymentBreakdown || []).map((p, i) => (
              <div key={p.name} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ background: COLORS[i % COLORS.length] }}></span>
                  <span className="text-gray-600 capitalize">{p.name === "wallet" ? "Digital Wallet" : p.name}</span>
                </div>
                <span className="font-medium text-primary">{fmt2(p.value)}</span>
              </div>
            ))}
            {(!(analytics?.paymentBreakdown || dashboard?.paymentBreakdown) || (analytics?.paymentBreakdown || dashboard?.paymentBreakdown || []).length === 0) && <p className="text-xs text-gray-400 text-center py-2">No payment data yet.</p>}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <div className="xl:col-span-2 bg-white border border-gray-100 rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-semibold text-primary">Top Vendors by Revenue</h2>
              <p className="text-xs text-gray-400 mt-0.5">Best performing stores (all-time revenue)</p>
            </div>
            <Link to="/admin/vendors" className="text-sm text-secondary hover:underline font-medium inline-flex items-center gap-1">View All</Link>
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

      <div className="bg-white border border-gray-100 rounded-xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <div>
            <h2 className="font-semibold text-primary">Recent Vendors</h2>
            <p className="text-xs text-gray-400 mt-0.5">Newest stores registered on the platform</p>
          </div>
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
    </div>
  );
};

export default SuperAdminDashboard;
