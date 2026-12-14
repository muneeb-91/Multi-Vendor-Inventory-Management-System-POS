import { useEffect, useState } from "react";
import { BarChart2, DollarSign, ShoppingCart, Package, TrendingUp, Wallet, Calendar } from "lucide-react";
import { toast } from "react-toastify";
import { getVendorReportRequest } from "../../features/report/reportAPI.js";
import Loader from "../../components/shared/Loader.jsx";

const StatCard = ({ label, value, sub, icon: Icon, iconBg, iconColor }) => (
  <div className="bg-white border border-gray-100 rounded-xl p-5">
    <div className="flex items-center justify-between mb-3">
      <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest">{label}</p>
      <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${iconBg}`}>
        <Icon className={`w-4 h-4 ${iconColor}`} />
      </div>
    </div>
    <p className="text-2xl font-bold text-primary">{value}</p>
    {sub && <p className="text-xs text-gray-400 mt-1">{sub}</p>}
  </div>
);

const toInputDate = (d) => d.toISOString().slice(0, 10);

const Reports = () => {
  const today = new Date();
  const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
  const [startDate, setStartDate] = useState(toInputDate(monthStart));
  const [endDate, setEndDate] = useState(toInputDate(today));
  const [loading, setLoading] = useState(true);
  const [report, setReport] = useState(null);

  useEffect(() => {
    let active = true;
    getVendorReportRequest({ startDate, endDate })
      .then((res) => {
        if (active) setReport(res.report);
      })
      .catch((error) => {
        if (active) toast.error(error.response?.data?.error || "Failed to load reports.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [startDate, endDate]);

  const orders = report?.orders || {};
  const purchases = report?.purchases || {};
  const profit = report?.profit || {};
  const products = report?.products || {};
  const topProducts = report?.topProducts || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-primary">Reports & Analytics</h1>
          <p className="text-sm text-gray-500 mt-0.5">Track sales, spending, profit, and inventory performance for your shop.</p>
        </div>
        <div className="flex flex-col sm:flex-row items-stretch sm:items-end gap-3 bg-white border border-gray-100 rounded-xl p-3">
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">From</label>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input type="date" value={startDate} onChange={(e) => { setLoading(true); setStartDate(e.target.value); }} className="pl-9 pr-3 py-2 border border-gray-200 rounded-lg text-sm text-primary outline-none focus:border-secondary" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">To</label>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input type="date" value={endDate} onChange={(e) => { setLoading(true); setEndDate(e.target.value); }} className="pl-9 pr-3 py-2 border border-gray-200 rounded-lg text-sm text-primary outline-none focus:border-secondary" />
            </div>
          </div>
        </div>
      </div>

      {loading ? (
        <Loader className="py-16 text-gray-500" />
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
            <StatCard label="Total Revenue" value={`Rs ${Number(orders.totalRevenue || 0).toLocaleString()}`} sub={`${orders.total || 0} completed orders`} icon={DollarSign} iconBg="bg-green-50" iconColor="text-secondary" />
            <StatCard label="Sold Goods Cost" value={`Rs ${Number(profit.soldGoodsCost || 0).toLocaleString()}`} sub="Cost of sold items" icon={Package} iconBg="bg-orange-50" iconColor="text-orange-600" />
            <StatCard label="Gross Profit" value={`Rs ${Number(profit.grossProfit || 0).toLocaleString()}`} sub={`Margin: ${profit.margin || 0}%`} icon={TrendingUp} iconBg="bg-indigo-50" iconColor="text-indigo-500" />
            <StatCard label="Total Spending" value={`Rs ${Number(purchases.totalSpent || 0).toLocaleString()}`} sub={`${purchases.total || 0} purchases`} icon={Wallet} iconBg="bg-red-50" iconColor="text-red-500" />
            <StatCard label="Items Sold" value={Number(orders.totalItemsSold || 0).toLocaleString()} sub={`Cancelled: ${orders.cancelled || 0}`} icon={ShoppingCart} iconBg="bg-amber-50" iconColor="text-amber-600" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="bg-white border border-gray-100 rounded-xl overflow-hidden">
              <div className="flex items-center gap-2 px-5 py-4 border-b border-gray-100">
                <BarChart2 className="w-4 h-4 text-secondary" />
                <h2 className="font-semibold text-primary">Sales Summary</h2>
              </div>
              <div className="p-5 space-y-3 text-sm">
                <div className="flex justify-between"><span className="text-gray-500">Completed Orders</span><span className="font-semibold text-primary">{orders.total || 0}</span></div>
                <div className="flex justify-between"><span className="text-gray-500">Cancelled Orders</span><span className="font-semibold text-primary">{orders.cancelled || 0}</span></div>
                <div className="flex justify-between"><span className="text-gray-500">Total Revenue</span><span className="font-semibold text-primary">Rs {Number(orders.totalRevenue || 0).toLocaleString()}</span></div>
                <div className="flex justify-between"><span className="text-gray-500">Total Discount</span><span className="font-semibold text-primary">Rs {Number(orders.totalDiscount || 0).toLocaleString()}</span></div>
                <div className="flex justify-between"><span className="text-gray-500">Total Tax</span><span className="font-semibold text-primary">Rs {Number(orders.totalTax || 0).toLocaleString()}</span></div>
                <div className="flex justify-between"><span className="text-gray-500">Items Sold</span><span className="font-semibold text-primary">{orders.totalItemsSold || 0}</span></div>
              </div>
            </div>

            <div className="bg-white border border-gray-100 rounded-xl overflow-hidden">
              <div className="flex items-center gap-2 px-5 py-4 border-b border-gray-100">
                <Package className="w-4 h-4 text-secondary" />
                <h2 className="font-semibold text-primary">Inventory Snapshot</h2>
              </div>
              <div className="p-5 space-y-3 text-sm">
                <div className="flex justify-between"><span className="text-gray-500">Total Products</span><span className="font-semibold text-primary">{products.total || 0}</span></div>
                <div className="flex justify-between"><span className="text-gray-500">Active Products</span><span className="font-semibold text-primary">{products.active || 0}</span></div>
                <div className="flex justify-between"><span className="text-gray-500">Inactive Products</span><span className="font-semibold text-primary">{products.inactive || 0}</span></div>
                <div className="flex justify-between"><span className="text-gray-500">Out of Stock</span><span className="font-semibold text-red-600">{products.outOfStock || 0}</span></div>
                <div className="flex justify-between"><span className="text-gray-500">Low Stock (≤ 5)</span><span className="font-semibold text-amber-600">{products.lowStock || 0}</span></div>
                <div className="flex justify-between"><span className="text-gray-500">Inventory Value (at cost)</span><span className="font-semibold text-primary">Rs {Number(products.inventoryValue || 0).toLocaleString()}</span></div>
              </div>
            </div>
          </div>

          <div className="bg-white border border-gray-100 rounded-xl overflow-hidden">
            <div className="flex items-center gap-2 px-5 py-4 border-b border-gray-100">
              <TrendingUp className="w-4 h-4 text-secondary" />
              <h2 className="font-semibold text-primary">Top Selling Products (by revenue)</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-xs text-gray-400 uppercase tracking-wide bg-gray-50 border-b border-gray-100">
                    <th className="px-5 py-3 font-medium">Product</th>
                    <th className="px-5 py-3 font-medium text-right">Qty Sold</th>
                    <th className="px-5 py-3 font-medium text-right">Revenue</th>
                  </tr>
                </thead>
                <tbody>
                  {topProducts.map((p) => (
                    <tr key={String(p._id)} className="border-b border-gray-50">
                      <td className="px-5 py-3 text-primary font-medium">{p.productName || "Unknown"}</td>
                      <td className="px-5 py-3 text-right text-gray-600">{p.quantitySold}</td>
                      <td className="px-5 py-3 text-right font-semibold text-primary">Rs {Number(p.revenue || 0).toLocaleString()}</td>
                    </tr>
                  ))}
                  {topProducts.length === 0 && (
                    <tr><td colSpan={3} className="px-5 py-10 text-center text-sm text-gray-400">No sales in this period.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default Reports;

