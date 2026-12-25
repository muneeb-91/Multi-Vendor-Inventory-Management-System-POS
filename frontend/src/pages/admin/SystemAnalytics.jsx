import { useEffect, useState } from "react";
import { Store, Package, ShoppingCart, DollarSign, TrendingUp, BarChart3, ArrowUpRight, Percent } from "lucide-react";
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid,
  ComposedChart, Line, AreaChart, Area,
} from "recharts";
import { toast } from "react-toastify";
import Loader from "../../components/shared/Loader.jsx";
import { formatDate } from "../../utils/formatDate";
import { getAdminAnalyticsRequest, getAdminVendorsRequest } from "../../features/admin/adminAPI.js";

const fmt = (n) => "Rs " + Number(n || 0).toLocaleString("en-PK", { maximumFractionDigits: 0 });
const fmt2 = (n) => "Rs " + Number(n || 0).toLocaleString("en-PK", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const toISO = (d) => d.toISOString().slice(0, 10);
const presetRange = (days) => { const to = new Date(); const from = new Date(); from.setDate(to.getDate() - (days - 1)); return { from: toISO(from), to: toISO(to) }; };

const Stat = ({ label, value, hint, icon: Icon, iconBg, iconColor }) => (
  <div className="bg-white border border-gray-100 rounded-xl p-5">
    <div className="flex items-center gap-3 mb-2">
      <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${iconBg}`}><Icon className={`w-4 h-4 ${iconColor}`} /></div>
      <p className="text-sm text-gray-500">{label}</p>
    </div>
    <p className="text-2xl font-bold text-primary">{value}</p>
    {hint && <p className="text-xs text-gray-400 mt-1">{hint}</p>}
  </div>
);

const SystemAnalytics = () => {
  const [analytics, setAnalytics] = useState(null);
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [rangeLoading, setRangeLoading] = useState(false);
  const [preset, setPreset] = useState("30");
  const [from, setFrom] = useState(presetRange(30).from);
  const [to, setTo] = useState(presetRange(30).to);

  const load = async (range = { from, to }) => {
    try {
      setRangeLoading(true);
      const [aRes, vRes] = await Promise.all([getAdminAnalyticsRequest(range), getAdminVendorsRequest()]);
      setAnalytics(aRes.analytics);
      setVendors(vRes.vendors || []);
    } catch (error) {
      toast.error(error?.response?.data?.error || "Failed to load reports.");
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
        const [aRes, vRes] = await Promise.all([getAdminAnalyticsRequest(init), getAdminVendorsRequest()]);
        if (!active) return;
        setAnalytics(aRes.analytics);
        setVendors(vRes.vendors || []);
      } catch (error) {
        if (active) toast.error(error?.response?.data?.error || "Failed to load reports.");
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, []);

  const applyPreset = (days) => { const r = presetRange(days); setPreset(String(days)); setFrom(r.from); setTo(r.to); load(r); };
  const applyCustom = () => {
    if (!from || !to) return toast.error("Select both From and To dates.");
    if (from > to) return toast.error("From date cannot be after To date.");
    setPreset("custom");
    load({ from, to });
  };

  if (loading) return <div className="py-16"><Loader className="text-gray-500" /></div>;
  if (!analytics) return <div className="text-sm text-gray-400 py-10 text-center">No report data.</div>;

  const t = analytics.totals || {};
  const activeVendors = vendors.filter((v) => v.status === "active");
  const vendorsWithRevenue = [...vendors].sort((a, b) => (b.totalRevenue || 0) - (a.totalRevenue || 0));
  const totalRevenueAll = vendorsWithRevenue.reduce((s, v) => s + (v.totalRevenue || 0), 0);
  const top5Revenue = vendorsWithRevenue.slice(0, 5).reduce((s, v) => s + (v.totalRevenue || 0), 0);
  const concentration = totalRevenueAll ? (top5Revenue / totalRevenueAll) * 100 : 0;
  const avgRevenuePerActiveVendor = activeVendors.length ? (activeVendors.reduce((s, v) => s + (v.totalRevenue || 0), 0) / activeVendors.length) : 0;
  const avgProductsPerVendor = vendors.length ? (vendors.reduce((s, v) => s + (v.productCount || 0), 0) / vendors.length) : 0;
  const completionRate = t.orders ? ((t.completedOrders || 0) / t.orders) * 100 : 0;

  const daily = analytics.dailySales || [];
  const avgDailyRevenue = daily.length ? daily.reduce((s, d) => s + (d.revenue || 0), 0) / daily.length : 0;
  const avgDailyOrders = daily.length ? daily.reduce((s, d) => s + (d.orders || 0), 0) / daily.length : 0;
  const bestDay = daily.reduce((best, d) => (!best || (d.revenue || 0) > (best.revenue || 0) ? d : best), null);

  const concentrationData = vendorsWithRevenue.slice(0, 7).map((v) => ({
    name: (v.shopName || "Vendor").length > 12 ? v.shopName.slice(0, 12) + "�" : (v.shopName || "Vendor"),
    revenue: v.totalRevenue || 0,
    orders: v.totalOrders || 0,
  }));

  const efficiencySeries = daily.map((d) => ({
    ...d,
    aov: d.orders ? Math.round((d.revenue || 0) / d.orders) : 0,
  }));

  const comparisonRows = vendorsWithRevenue.slice(0, 8).map((v) => {
    const revenue = v.totalRevenue || 0;
    const orders = v.totalOrders || 0;
    return {
      id: v._id,
      shopName: v.shopName || "-",
      status: v.status,
      revenue,
      orders,
      avgOrder: orders ? revenue / orders : 0,
      products: v.productCount || 0,
      revenueShare: totalRevenueAll ? (revenue / totalRevenueAll) * 100 : 0,
    };
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col xl:flex-row xl:items-end xl:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-primary">Reports & Insights</h1>
          <p className="text-sm text-gray-500 mt-0.5">Deeper platform analysis, comparisons, and concentration insights.</p>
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
            <label className="block"><span className="text-[11px] text-gray-400 font-medium">From</span><input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="mt-1 block border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-700 bg-white" /></label>
            <label className="block"><span className="text-[11px] text-gray-400 font-medium">To</span><input type="date" value={to} onChange={(e) => setTo(e.target.value)} className="mt-1 block border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-700 bg-white" /></label>
            <button onClick={applyCustom} className="px-4 py-2 rounded-lg bg-primary text-white text-sm font-semibold hover:bg-primary/90 cursor-pointer">Apply</button>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 text-xs text-gray-500">
        <BarChart3 className="w-4 h-4 text-secondary" />
        <span>Report period: <span className="font-semibold text-primary">{formatDate(from)} - {formatDate(to)}</span></span>
        {rangeLoading && <span className="text-secondary">(updating...)</span>}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <Stat label="Avg. Daily Revenue" value={fmt2(avgDailyRevenue)} hint={`Based on ${daily.length} day(s) in range`} icon={DollarSign} iconBg="bg-green-50" iconColor="text-secondary" />
        <Stat label="Avg. Daily Orders" value={avgDailyOrders.toFixed(1)} hint="Order volume consistency" icon={ShoppingCart} iconBg="bg-indigo-50" iconColor="text-indigo-500" />
        <Stat label="Revenue Concentration" value={`${concentration.toFixed(1)}%`} hint="Top 5 vendors share of all-time revenue" icon={TrendingUp} iconBg="bg-amber-50" iconColor="text-amber-500" />
        <Stat label="Completion Rate (Period)" value={`${completionRate.toFixed(1)}%`} hint={`${t.completedOrders || 0} of ${t.orders || 0} orders completed`} icon={Percent} iconBg="bg-cyan-50" iconColor="text-cyan-600" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <Stat label="Avg. Revenue / Active Vendor" value={fmt(avgRevenuePerActiveVendor)} hint={`${activeVendors.length} active vendors`} icon={Store} iconBg="bg-blue-50" iconColor="text-blue-500" />
        <Stat label="Avg. Products / Vendor" value={avgProductsPerVendor.toFixed(1)} hint={`Across ${vendors.length} vendors`} icon={Package} iconBg="bg-purple-50" iconColor="text-purple-500" />
        <Stat label="Best Revenue Day" value={bestDay ? fmt(bestDay.revenue) : "-"} hint={bestDay ? formatDate(bestDay.date) : "No sales in range"} icon={ArrowUpRight} iconBg="bg-emerald-50" iconColor="text-emerald-600" />
        <Stat label="Best Day Orders" value={bestDay ? (bestDay.orders || 0) : 0} hint={bestDay ? `On ${formatDate(bestDay.date)}` : "No sales in range"} icon={ShoppingCart} iconBg="bg-rose-50" iconColor="text-rose-500" />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <div className="xl:col-span-2 bg-white border border-gray-100 rounded-xl p-5">
          <div className="mb-4">
            <h2 className="font-semibold text-primary">Revenue vs Average Order Value</h2>
            <p className="text-xs text-gray-400 mt-0.5">Daily revenue (bars) compared with AOV (line) for the selected period</p>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <ComposedChart data={efficiencySeries}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
              <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: "#94A3B8" }} />
              <YAxis yAxisId="left" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: "#94A3B8" }} tickFormatter={(v) => v >= 1000 ? `${(v/1000).toFixed(0)}k` : v} />
              <YAxis yAxisId="right" orientation="right" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: "#94A3B8" }} tickFormatter={(v) => v >= 1000 ? `${(v/1000).toFixed(0)}k` : v} />
              <Tooltip formatter={(v, n) => [n === "orders" ? v : fmt2(v), n === "revenue" ? "Revenue" : n === "aov" ? "Avg. Order Value" : "Orders"]} contentStyle={{ borderRadius: 10, border: "1px solid #E2E8F0", fontSize: 12 }} />
              <Bar yAxisId="left" dataKey="revenue" fill="#10B981" radius={[6, 6, 0, 0]} />
              <Line yAxisId="right" type="monotone" dataKey="aov" stroke="#6366F1" strokeWidth={2.5} dot={false} />
            </ComposedChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white border border-gray-100 rounded-xl p-5">
          <div className="mb-4">
            <h2 className="font-semibold text-primary">Daily Order Volume</h2>
            <p className="text-xs text-gray-400 mt-0.5">Orders per day in the selected period</p>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={daily}>
              <defs>
                <linearGradient id="ordG" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366F1" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#6366F1" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
              <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: "#94A3B8" }} />
              <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: "#94A3B8" }} allowDecimals={false} />
              <Tooltip formatter={(v) => [v, "Orders"]} contentStyle={{ borderRadius: 10, border: "1px solid #E2E8F0", fontSize: 12 }} />
              <Area type="monotone" dataKey="orders" stroke="#6366F1" strokeWidth={2.5} fill="url(#ordG)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        <div className="bg-white border border-gray-100 rounded-xl p-5">
          <div className="mb-4">
            <h2 className="font-semibold text-primary">Vendor Revenue Concentration</h2>
            <p className="text-xs text-gray-400 mt-0.5">Top vendors by all-time revenue (comparison view)</p>
          </div>
          {concentrationData.length > 0 ? (
            <ResponsiveContainer width="100%" height={290}>
              <BarChart data={concentrationData} layout="vertical" margin={{ left: 10, right: 16 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#F1F5F9" />
                <XAxis type="number" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: "#94A3B8" }} tickFormatter={(v) => v >= 1000 ? `${(v/1000).toFixed(0)}k` : v} />
                <YAxis type="category" dataKey="name" width={100} axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: "#64748B" }} />
                <Tooltip formatter={(v, n) => [n === "revenue" ? fmt2(v) : v, n === "revenue" ? "Revenue" : "Orders"]} contentStyle={{ borderRadius: 10, border: "1px solid #E2E8F0", fontSize: 12 }} />
                <Bar dataKey="revenue" fill="#6366F1" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : <div className="h-[290px] flex items-center justify-center text-sm text-gray-400">No vendor data.</div>}
          <div className="mt-4 border-t border-gray-100 pt-4 space-y-2">
            <div className="flex items-center justify-between text-sm"><span className="text-gray-500">Top 5 revenue share</span><span className="font-semibold text-primary">{concentration.toFixed(1)}%</span></div>
            <div className="w-full h-2 rounded-full bg-gray-100 overflow-hidden">
              <div className="h-full bg-indigo-500 rounded-full" style={{ width: `${Math.min(concentration, 100)}%` }} />
            </div>
            <p className="text-xs text-gray-400">Higher concentration means revenue depends more on a few vendors.</p>
          </div>
        </div>

        <div className="bg-white border border-gray-100 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100">
            <h2 className="font-semibold text-primary">Vendor Performance Comparison</h2>
            <p className="text-xs text-gray-400 mt-0.5">Top vendors compared by revenue, orders, AOV, and catalog size</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-gray-400 uppercase tracking-wide bg-gray-50 border-b border-gray-100">
                  <th className="px-4 py-3 font-medium">Vendor</th>
                  <th className="px-4 py-3 font-medium text-right">Revenue</th>
                  <th className="px-4 py-3 font-medium text-right">Orders</th>
                  <th className="px-4 py-3 font-medium text-right hidden md:table-cell">AOV</th>
                  <th className="px-4 py-3 font-medium text-right hidden lg:table-cell">Share</th>
                </tr>
              </thead>
              <tbody>
                {comparisonRows.map((v) => (
                  <tr key={v.id} className="border-b border-gray-50">
                    <td className="px-4 py-3.5">
                      <p className="font-medium text-primary truncate max-w-[180px]">{v.shopName}</p>
                      <p className="text-xs text-gray-400">{v.products} products</p>
                    </td>
                    <td className="px-4 py-3.5 text-right font-semibold text-primary">{fmt(v.revenue)}</td>
                    <td className="px-4 py-3.5 text-right text-gray-600">{v.orders}</td>
                    <td className="px-4 py-3.5 text-right text-gray-600 hidden md:table-cell">{fmt2(v.avgOrder)}</td>
                    <td className="px-4 py-3.5 text-right hidden lg:table-cell">
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-600 text-xs font-semibold">{v.revenueShare.toFixed(1)}%</span>
                    </td>
                  </tr>
                ))}
                {comparisonRows.length === 0 && <tr><td colSpan={5} className="px-4 py-10 text-center text-sm text-gray-400">No vendor data.</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SystemAnalytics;
