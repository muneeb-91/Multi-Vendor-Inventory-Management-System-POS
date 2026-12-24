import { useEffect } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import { Package, AlertTriangle, ShoppingCart, ClipboardList, ArrowRight, Package2 } from "lucide-react";
import Loader from "../../components/shared/Loader.jsx";
import { formatDate } from "../../utils/formatDate.js";
import { getProductsRequest } from "../../features/product/productAPI.js";
import { fetchProductsStart, fetchProductsSuccess, fetchProductsFailure } from "../../features/product/productSlice.js";
import { getOrdersRequest } from "../../features/order/orderAPI.js";
import { fetchOrdersStart, fetchOrdersSuccess, fetchOrdersFailure } from "../../features/order/orderSlice.js";

const fmt = (n) => "Rs " + Number(n || 0).toLocaleString("en-PK", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const ManagerDashboard = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { products, fetchProductsLoading } = useSelector((state) => state.products);
  const { orders, fetchOrdersLoading } = useSelector((state) => state.orders);

  useEffect(() => {
    const load = async () => {
      try {
        dispatch(fetchProductsStart());
        dispatch(fetchOrdersStart());
        const [pRes, oRes] = await Promise.all([getProductsRequest(), getOrdersRequest()]);
        dispatch(fetchProductsSuccess(pRes.products || []));
        dispatch(fetchOrdersSuccess(oRes.orders || []));
      } catch (error) {
        dispatch(fetchProductsFailure());
        dispatch(fetchOrdersFailure());
        toast.error(error.response?.data?.error || "Failed to load dashboard data.");
      }
    };
    load();
  }, [dispatch]);

  const loading = fetchProductsLoading || fetchOrdersLoading;
  const today = new Date().toDateString();
  const lowStock = products.filter((p) => Number(p.stock ?? 0) <= 5);
  const outOfStockCount = lowStock.filter((p) => Number(p.stock ?? 0) <= 0).length;
  const ordersToday = orders.filter((o) => new Date(o.createdAt).toDateString() === today);
  const myOrders = orders.filter((o) => String(o.generatedBy?.id) === String(user?._id));

  const cards = [
    { label: "Total Products", value: products.length, hint: "In catalog", icon: Package, iconBg: "bg-indigo-50", iconColor: "text-indigo-500" },
    { label: "Low Stock Alerts", value: lowStock.length, hint: outOfStockCount ? `${outOfStockCount} out of stock` : "No out-of-stock items", icon: AlertTriangle, iconBg: "bg-red-50", iconColor: "text-red-500" },
    { label: "Orders Today", value: ordersToday.length, hint: formatDate(new Date()), icon: ShoppingCart, iconBg: "bg-purple-50", iconColor: "text-purple-500" },
    { label: "My Orders", value: myOrders.length, hint: "Created by you", icon: ClipboardList, iconBg: "bg-green-50", iconColor: "text-secondary" },
  ];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-primary">Dashboard</h1>
        <p className="text-sm text-gray-500 mt-0.5">Live store overview and inventory status.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {cards.map(({ label, value, hint, icon: Icon, iconBg, iconColor }) => (
          <div key={label} className="bg-white border border-gray-100 rounded-xl p-5">
            <div className="flex items-start justify-between mb-3">
              <p className="text-xs text-gray-400 uppercase tracking-wide">{label}</p>
              <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${iconBg}`}>
                <Icon className={`w-4 h-4 ${iconColor}`} />
              </div>
            </div>
            <p className="text-3xl font-bold text-primary">{loading ? "—" : value}</p>
            <p className="text-xs text-gray-400 mt-2">{hint}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 bg-white border border-gray-100 rounded-xl overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
            <h2 className="font-semibold text-primary">Recent Orders</h2>
            <Link to="/manager/orders" className="text-sm text-secondary hover:underline font-medium inline-flex items-center gap-1">
              View All <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-gray-400 uppercase tracking-wide bg-gray-50 border-b border-gray-100">
                  <th className="px-5 py-3 font-medium">Order ID</th>
                  <th className="px-5 py-3 font-medium hidden sm:table-cell">Customer</th>
                  <th className="px-5 py-3 font-medium hidden md:table-cell">Date</th>
                  <th className="px-5 py-3 font-medium text-right">Amount</th>
                </tr>
              </thead>
              <tbody>
                {orders.slice(0, 5).map((o) => (
                  <tr key={o._id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                    <td className="px-5 py-3.5 font-mono text-xs text-gray-500">{o.orderNumber}</td>
                    <td className="px-5 py-3.5 font-medium text-primary hidden sm:table-cell">{o.customerName}</td>
                    <td className="px-5 py-3.5 text-gray-500 hidden md:table-cell">{formatDate(o.createdAt)}</td>
                    <td className="px-5 py-3.5 text-right font-semibold text-primary">{fmt(o.grandTotal)}</td>
                  </tr>
                ))}
                {loading && (<tr><td colSpan={4} className="py-8"><Loader className="text-gray-500" /></td></tr>)}
                {!loading && orders.length === 0 && (
                  <tr><td colSpan={4} className="px-5 py-10 text-center text-sm text-gray-400">No orders yet.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="space-y-4">
          <div className="bg-primary rounded-xl p-5">
            <h2 className="font-semibold text-white mb-3">Quick Actions</h2>
            <div className="space-y-2">
              <Link to="/manager/create-order" className="flex items-center gap-3 p-3 rounded-lg bg-white/10 hover:bg-white/15 transition-colors">
                <div className="w-8 h-8 rounded-lg bg-secondary flex items-center justify-center shrink-0">
                  <ShoppingCart className="w-4 h-4 text-white" />
                </div>
                <div>
                  <p className="text-sm font-medium text-white">Create Order</p>
                  <p className="text-xs text-gray-400">Record a new sale</p>
                </div>
              </Link>
              <Link to="/manager/stock-alerts" className="flex items-center gap-3 p-3 rounded-lg bg-white/10 hover:bg-white/15 transition-colors">
                <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center shrink-0">
                  <AlertTriangle className="w-4 h-4 text-white" />
                </div>
                <div>
                  <p className="text-sm font-medium text-white">Stock Alerts</p>
                  <p className="text-xs text-gray-400">Review low stock items</p>
                </div>
              </Link>
            </div>
          </div>

          <div className="bg-white border border-gray-100 rounded-xl overflow-hidden">
            <div className="flex items-center gap-2 px-5 py-4 border-b border-gray-100">
              <AlertTriangle className="w-4 h-4 text-red-500" />
              <h2 className="font-semibold text-primary">Low Stock</h2>
            </div>
            <div className="divide-y divide-gray-50">
              {lowStock.slice(0, 4).map((p) => (
                <div key={p._id} className="flex items-center gap-3 px-5 py-3.5">
                  <div className="w-8 h-8 rounded-lg bg-red-50 flex items-center justify-center shrink-0">
                    <Package2 className="w-4 h-4 text-red-500" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-primary truncate">{p.name}</p>
                    <p className="text-xs text-gray-400">{p.sku || "No SKU"}</p>
                  </div>
                  <p className={`text-sm font-bold shrink-0 ${Number(p.stock ?? 0) <= 0 ? "text-red-600" : "text-amber-600"}`}>
                    {p.stock} left
                  </p>
                </div>
              ))}
              {!loading && lowStock.length === 0 && (
                <p className="px-5 py-6 text-center text-sm text-gray-400">All products are well stocked.</p>
              )}
              {loading && (<div className="py-6"><Loader className="text-gray-500" /></div>)}
            </div>
            <div className="px-5 py-3 border-t border-gray-100">
              <Link to="/manager/stock-alerts" className="block w-full text-center text-sm text-secondary hover:underline font-medium">
                View All Alerts
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ManagerDashboard;
