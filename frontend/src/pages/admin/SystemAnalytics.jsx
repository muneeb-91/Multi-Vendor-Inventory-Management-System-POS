import { useEffect, useState } from "react";
import { Store, Package, ShoppingCart, DollarSign } from "lucide-react";
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, Cell,
  AreaChart, Area, PieChart, Pie, Legend, Line,
} from "recharts";
import { toast } from "react-toastify";
import Loader from "../../components/shared/Loader.jsx";
import { getAdminAnalyticsRequest } from "../../features/admin/adminAPI.js";

const fmt = (n) => "Rs " + Number(n || 0).toLocaleString("en-PK", { maximumFractionDigits: 0 });
const COLORS = ["#10B981", "#6366F1", "#F59E0B", "#EF4444", "#06B6D4", "#8B5CF6", "#EC4899"];
const STATUS_COLORS = { active: "#10B981", pending: "#F59E0B", suspended: "#F97316", rejected: "#EF4444" };

const SystemAnalytics = () => {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const res = await getAdminAnalyticsRequest();
        setAnalytics(res.analytics);
      } catch (error) {
        toast.error(error?.response?.data?.error || "Failed to load analytics.");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) return <div className="py-16"><Loader className="text-gray-500" /></div>;
  if (!analytics) return <div className="text-sm text-gray-400 py-10 text-center">No analytics data.</div>;

  const k = analytics.kpis || {};

  const stats = [
    { label: "Total Revenue", value: fmt(k.totalRevenue), sub: `This month ${fmt(k.monthRevenue)}`, icon: DollarSign, iconBg: "bg-green-50", iconColor: "text-secondary" },
    { label: "Total Orders", value: Number(k.totalOrders || 0).toLocaleString(), sub: `${k.monthOrders || 0} this month`, icon: ShoppingCart, iconBg: "bg-indigo-50", iconColor: "text-indigo-500" },
    { label: "Active Vendors", value: Number(k.activeVendors || 0).toLocaleString(), sub: `${k.totalVendors || 0} total registered`, icon: Store, iconBg: "bg-blue-50", iconColor: "text-blue-500" },
    { label: "Products", value: Number(k.totalProducts || 0).toLocaleString(), sub: `${k.totalManagers || 0} managers`, icon: Package, iconBg: "bg-purple-50", iconColor: "text-purple-500" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-primary">Platform Analytics</h1>
        <p className="text-sm text-gray-500 mt-0.5">Real-time platform performance across vendors, orders, and catalog.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {stats.map((s) => (
          <div key={s.label} className="bg-white border border-gray-100 rounded-xl p-5">
            <div className="flex items-start justify-between mb-3">
              <div>
                <p className="text-sm text-gray-500">{s.label}</p>
                <p className="text-2xl font-bold text-primary mt-1">{s.value}</p>
              </div>
              <div className={`w-10 h-10 rounded-lg ${s.iconBg} flex items-center justify-center shrink-0`}>
                <s.icon className={`w-5 h-5 ${s.iconColor}`} />
              </div>
            </div>
            <p className="text-xs text-gray-400">{s.sub}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <div className="xl:col-span-2 bg-white border border-gray-100 rounded-xl p-5">
          <div className="mb-4">
            <h2 className="font-semibold text-primary">Revenue & Orders (6 Months)</h2>
            <p className="text-xs text-gray-400 mt-0.5">Completed order revenue and volume by month</p>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={analytics.monthly}>
              <defs>
                <linearGradient id="mRev" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10B981" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
              <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: "#94A3B8" }} />
              <YAxis yAxisId="left" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: "#94A3B8" }} tickFormatter={(v) => v >= 1000 ? `${(v/1000).toFixed(0)}k` : v} />
              <YAxis yAxisId="right" orientation="right" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: "#94A3B8" }} />
              <Tooltip formatter={(v, n) => [n === "revenue" ? fmt(v) : v, n === "revenue" ? "Revenue" : "Orders"]} contentStyle={{ borderRadius: 10, border: "1px solid #E2E8F0", fontSize: 12 }} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Area yAxisId="left" type="monotone" dataKey="revenue" name="Revenue" stroke="#10B981" strokeWidth={2.5} fill="url(#mRev)" />
              <Line yAxisId="right" type="monotone" dataKey="orders" name="Orders" stroke="#6366F1" strokeWidth={2} dot={{ r: 3 }} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white border border-gray-100 rounded-xl p-5">
          <div className="mb-4">
            <h2 className="font-semibold text-primary">Vendor Status</h2>
            <p className="text-xs text-gray-400 mt-0.5">Current vendor account distribution</p>
          </div>
          <div className="h-[240px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={analytics.statusDist} dataKey="value" nameKey="name" innerRadius={55} outerRadius={85} paddingAngle={4}>
                  {analytics.statusDist.map((entry) => <Cell key={entry.name} fill={STATUS_COLORS[entry.name] || "#94A3B8"} />)}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: 10, border: "1px solid #E2E8F0", fontSize: 12 }} />
                <Legend verticalAlign="bottom" iconType="circle" wrapperStyle={{ fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-2 mt-2">
            {analytics.statusDist.map((s) => (
              <div key={s.name} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ background: STATUS_COLORS[s.name] || "#94A3B8" }}></span>
                  <span className="text-gray-600 capitalize">{s.name}</span>
                </div>
                <span className="font-semibold text-primary">{s.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        <div className="bg-white border border-gray-100 rounded-xl p-5">
          <div className="mb-4">
            <h2 className="font-semibold text-primary">Top Vendors by Revenue</h2>
            <p className="text-xs text-gray-400 mt-0.5">Highest grossing vendors (completed orders)</p>
          </div>
          {analytics.topVendors.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={analytics.topVendors} layout="vertical" margin={{ left: 10, right: 10 }}>
                <CartesianGrid horizontal={false} stroke="#F1F5F9" />
                <XAxis type="number" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: "#94A3B8" }} tickFormatter={(v) => v >= 1000 ? `${(v/1000).toFixed(0)}k` : v} />
                <YAxis type="category" dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: "#64748B" }} width={100} />
                <Tooltip formatter={(v) => [fmt(v), "Revenue"]} contentStyle={{ borderRadius: 10, border: "1px solid #E2E8F0", fontSize: 12 }} />
                <Bar dataKey="revenue" radius={[0, 8, 8, 0]} barSize={22}>
                  {analytics.topVendors.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : <div className="h-[300px] flex items-center justify-center text-sm text-gray-400">No vendor revenue data yet.</div>}
        </div>

        <div className="bg-white border border-gray-100 rounded-xl p-5">
          <div className="mb-4">
            <h2 className="font-semibold text-primary">Vendor Growth</h2>
            <p className="text-xs text-gray-400 mt-0.5">Cumulative registered vendors over 6 months</p>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={analytics.vendorGrowth}>
              <defs>
                <linearGradient id="vG" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366F1" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#6366F1" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
              <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: "#94A3B8" }} />
              <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: "#94A3B8" }} />
              <Tooltip contentStyle={{ borderRadius: 10, border: "1px solid #E2E8F0", fontSize: 12 }} />
              <Area type="monotone" dataKey="vendors" name="Vendors" stroke="#6366F1" strokeWidth={2.5} fill="url(#vG)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-white border border-gray-100 rounded-xl p-5">
        <div className="mb-4">
          <h2 className="font-semibold text-primary">Product Distribution by Category</h2>
          <p className="text-xs text-gray-400 mt-0.5">Where products are concentrated across the platform</p>
        </div>
        {analytics.categoryDist.length > 0 ? (
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={analytics.categoryDist} barSize={40}>
              <CartesianGrid vertical={false} stroke="#F1F5F9" />
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: "#64748B" }} />
              <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: "#94A3B8" }} />
              <Tooltip contentStyle={{ borderRadius: 10, border: "1px solid #E2E8F0", fontSize: 12 }} />
              <Bar dataKey="value" name="Products" radius={[8, 8, 0, 0]}>
                {analytics.categoryDist.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        ) : <div className="h-[200px] flex items-center justify-center text-sm text-gray-400">No category data yet.</div>}
      </div>
    </div>
  );
};

export default SystemAnalytics;
