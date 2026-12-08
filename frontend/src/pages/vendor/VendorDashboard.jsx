import { useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Package, AlertTriangle, ShoppingCart, DollarSign, TrendingUp, AlertCircle, Plus, ClipboardList, UserPlus, MoreVertical } from "lucide-react";
import { toast } from "react-toastify";
import { quickActions } from "../../data";
import { fetchProductsStart, fetchProductsSuccess, fetchProductsFailure } from "../../features/product/productSlice.js";
import { getProductsRequest } from "../../features/product/productAPI.js";
import { fetchOrdersStart, fetchOrdersSuccess, fetchOrdersFailure } from "../../features/order/orderSlice.js";
import { getOrdersRequest } from "../../features/order/orderAPI.js";
import Loader from "../../components/shared/Loader.jsx";
import { formatDate } from "../../utils/formatDate.js";

const fmt = (n) => "Rs " + Number(n || 0).toLocaleString("en-PK", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const fmtShort = (n) => "Rs " + Number(n || 0).toLocaleString("en-PK");
const timeAgo = (d) => {
  if (!d) return "-";
  const diff = Date.now() - new Date(d).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return mins + "m ago";
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return hrs + "h ago";
  const days = Math.floor(hrs / 24);
  return days + "d ago";
};

const VendorDashboard = () => {
  const dispatch = useDispatch();
  const { products, fetchProductsLoading } = useSelector((state) => state.products);
  const { orders, fetchOrdersLoading } = useSelector((state) => state.orders);

  useEffect(() => {
    const load = async () => {
      try {
        dispatch(fetchProductsStart());
        const pRes = await getProductsRequest();
        dispatch(fetchProductsSuccess(pRes.products || []));
      } catch (error) {
        dispatch(fetchProductsFailure());
        toast.error(error.response?.data?.error || "Failed to load dashboard products.");
      }
      try {
        dispatch(fetchOrdersStart());
        const oRes = await getOrdersRequest();
        dispatch(fetchOrdersSuccess(oRes.orders || []));
      } catch (error) {
        dispatch(fetchOrdersFailure());
        toast.error(error.response?.data?.error || "Failed to load dashboard orders.");
      }
    };
    load();
  }, [dispatch]);

  const stats = useMemo(() => {
    const activeProducts = products.filter((p) => p.status === "active");
    const lowStock = products.filter((p) => Number(p.stockQuantity) <= Number(p.lowStockThreshold || 0));
    const today = new Date();
    const todaysOrders = orders.filter((o) => {
      const d = new Date(o.createdAt);
      return d.getFullYear() === today.getFullYear() && d.getMonth() === today.getMonth() && d.getDate() === today.getDate();
    });
    const completed = orders.filter((o) => o.orderStatus === "completed");
    const salesToday = todaysOrders.filter((o) => o.orderStatus === "completed").reduce((s, o) => s + Number(o.grandTotal || 0), 0);
    return {
      totalProducts: products.length,
      activeProducts: activeProducts.length,
      lowStockCount: lowStock.length,
      todaysOrders: todaysOrders.length,
      salesToday,
      completedCount: completed.length,
    };
  }, [products, orders]);

  const cards = [
    { label: "Total Products", value: String(stats.totalProducts), icon: Package, iconBg: "bg-indigo-50", iconColor: "text-indigo-500", badge: `${stats.activeProducts} active`, badgeOk: true },
    { label: "Low Stock Alerts", value: String(stats.lowStockCount), icon: AlertTriangle, iconBg: "bg-red-50", iconColor: "text-red-500", badge: stats.lowStockCount > 0 ? "Needs attention" : "All good", badgeOk: stats.lowStockCount === 0 },
    { label: "Today's Orders", value: String(stats.todaysOrders), icon: ShoppingCart, iconBg: "bg-green-50", iconColor: "text-secondary", badge: "Based on today", badgeOk: true },
    { label: "Total Sales Today", value: fmtShort(stats.salesToday), icon: DollarSign, iconBg: "bg-orange-50", iconColor: "text-orange-500", badge: `${stats.completedCount} completed orders`, badgeOk: true },
  ];

  const recentProducts = [...products].sort((a,b)=> new Date(b.createdAt)-new Date(a.createdAt)).slice(0,5);
  const recentOrders = [...orders].sort((a,b)=> new Date(b.createdAt)-new Date(a.createdAt)).slice(0,5);
  const loading = fetchProductsLoading || fetchOrdersLoading;

  return (
    <div className="-m-6">
      <div className="p-6 space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-primary">Dashboard Overview</h1>
          <p className="text-sm text-gray-500 mt-1">Live data from your store.</p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {cards.map((s) => (
            <div key={s.label} className="bg-white border border-gray-100 rounded-xl p-4">
              <div className="flex items-start justify-between mb-3">
                <p className="text-xs text-gray-400 uppercase tracking-wide">{s.label}</p>
                <div className={`w-9 h-9 rounded-lg ${s.iconBg} flex items-center justify-center shrink-0`}>
                  <s.icon className={`w-4 h-4 ${s.iconColor}`} />
                </div>
              </div>
              <p className="text-2xl font-bold text-primary">{s.value}</p>
              {s.badge && (
                <p className={`text-xs mt-1.5 flex items-center gap-1 font-medium ${s.badgeOk ? "text-secondary" : "text-red-500"}`}>
                  {s.badgeOk ? <TrendingUp className="w-3 h-3" /> : <AlertCircle className="w-3 h-3" />}
                  {s.badge}
                </p>
              )}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="lg:col-span-2 space-y-5">
            <div className="bg-white border border-gray-100 rounded-xl p-5">
              <h2 className="font-semibold text-primary mb-4 flex items-center gap-2">
                <span className="text-secondary">⚡</span> Quick Actions
              </h2>
              <div className="grid grid-cols-3 gap-3">
                {quickActions.map(({ label, icon: Icon, to }) => (
                  <Link key={label} to={to} className="flex flex-col items-center gap-2 p-4 rounded-xl border border-gray-100 hover:border-secondary/30 hover:bg-secondary/5 transition-all cursor-pointer group">
                    <div className="w-10 h-10 rounded-xl bg-gray-50 group-hover:bg-secondary/10 flex items-center justify-center transition-colors">
                      <Icon className="w-5 h-5 text-gray-500 group-hover:text-secondary transition-colors" />
                    </div>
                    <span className="text-xs font-medium text-gray-600 group-hover:text-primary text-center">{label}</span>
                  </Link>
                ))}
              </div>
            </div>

            <div className="bg-white border border-gray-100 rounded-xl overflow-hidden">
              <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
                <h2 className="font-semibold text-primary">Recent Products</h2>
                <Link to="/vendor/products" className="text-sm text-secondary hover:underline font-medium">View All →</Link>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left text-xs text-gray-400 uppercase tracking-wide border-b border-gray-100 bg-gray-50">
                      <th className="px-5 py-3 font-medium">Product</th>
                      <th className="px-5 py-3 font-medium hidden sm:table-cell">SKU</th>
                      <th className="px-5 py-3 font-medium">Price</th>
                      <th className="px-5 py-3 font-medium">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentProducts.map((p) => {
                      const low = Number(p.stockQuantity) <= Number(p.lowStockThreshold || 0);
                      return (
                        <tr key={p._id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                          <td className="px-5 py-3.5">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center shrink-0">
                                <Package className="w-4 h-4 text-gray-400" />
                              </div>
                              <span className="font-medium text-primary text-sm">{p.name}</span>
                            </div>
                          </td>
                          <td className="px-5 py-3.5 font-mono text-xs text-gray-400 hidden sm:table-cell">{p.sku || "-"}</td>
                          <td className="px-5 py-3.5 text-gray-700">{fmt(p.sellingPrice)}</td>
                          <td className="px-5 py-3.5">
                            <span className={`px-2.5 py-1 rounded-lg text-xs font-semibold ${low ? "bg-red-50 text-red-600" : "bg-indigo-50 text-indigo-600"}`}>
                              {low ? `Low Stock (${p.stockQuantity})` : `In Stock (${p.stockQuantity})`}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                    {loading && (
                      <tr><td colSpan={4} className="py-8"><Loader className="text-gray-500" /></td></tr>
                    )}
                    {!loading && recentProducts.length === 0 && (
                      <tr><td colSpan={4} className="px-5 py-10 text-center text-sm text-gray-400">No products yet.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <div className="bg-white border border-gray-100 rounded-xl flex flex-col">
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
              <h2 className="font-semibold text-primary">Recent Orders</h2>
              <Link to="/vendor/orders" className="text-sm text-secondary hover:underline font-medium">View All</Link>
            </div>

            <div className="flex-1 divide-y divide-gray-50">
              {recentOrders.map((o) => {
                const initials = (o.customerName || "W").split(" ").filter(Boolean).slice(0,2).map(s=>s[0].toUpperCase()).join("");
                return (
                  <div key={o._id} className="flex items-center justify-between px-5 py-3.5 hover:bg-gray-50 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 bg-secondary/10 text-secondary">{initials || "W"}</div>
                      <div>
                        <p className="text-xs font-mono text-gray-500">{o.orderNumber}</p>
                        <p className="text-sm font-medium text-primary">{o.customerName || "Walk-in Customer"}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className={`text-sm font-semibold ${o.orderStatus === "completed" ? "text-secondary" : "text-primary"}`}>{fmt(o.grandTotal)}</p>
                      <p className="text-xs text-gray-400">{timeAgo(o.createdAt)}</p>
                    </div>
                  </div>
                );
              })}
              {loading && <div className="py-8"><Loader className="text-gray-500" /></div>}
              {!loading && recentOrders.length === 0 && <div className="px-5 py-10 text-center text-sm text-gray-400">No orders yet.</div>}
            </div>

            <div className="px-5 py-4 border-t border-gray-100">
              <Link to="/vendor/orders" className="block w-full text-center py-2 rounded-lg border border-gray-200 text-sm font-medium text-primary hover:bg-gray-50 transition-colors">
                View All Orders
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VendorDashboard;
