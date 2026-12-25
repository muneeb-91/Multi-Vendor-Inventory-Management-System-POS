import { useEffect, useMemo, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { Download, Eye, ShoppingCart, DollarSign, TrendingUp, X, Store } from "lucide-react";
import { toast } from "react-toastify";
import Loader from "../../components/shared/Loader.jsx";
import { formatDate } from "../../utils/formatDate";
import { getAdminOrdersRequest } from "../../features/admin/adminAPI.js";

const fmt2 = (n) => "Rs " + Number(n || 0).toLocaleString("en-PK", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const OrdersManagement = () => {
  const { globalSearch = "" } = useOutletContext() || {};
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState("all");
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const res = await getAdminOrdersRequest();
        setOrders(res.orders || []);
      } catch (error) {
        toast.error(error?.response?.data?.error || "Failed to load orders.");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const q = globalSearch.trim().toLowerCase();
  const filtered = useMemo(() => orders.filter((o) => {
    const matchQ = !q || [o.orderNumber, o.customerName, o.store?.shopName, o.paymentMethod, o.orderStatus, o.generatedBy?.name].some((v) => String(v || "").toLowerCase().includes(q));
    const matchStatus = status === "all" || o.orderStatus === status;
    return matchQ && matchStatus;
  }), [orders, q, status]);

  const stats = useMemo(() => {
    const completed = orders.filter((o) => o.orderStatus === "completed");
    const revenue = completed.reduce((s, o) => s + (o.grandTotal || 0), 0);
    return { total: orders.length, revenue, avg: completed.length ? revenue / completed.length : 0 };
  }, [orders]);

  const exportCsv = () => {
    const rows = [["Order Number", "Shop", "Customer", "Items", "Total", "Payment", "Status", "Date"]];
    filtered.forEach((o) => rows.push([o.orderNumber, o.store?.shopName || "", o.customerName, o.items?.length || 0, o.grandTotal, o.paymentMethod, o.orderStatus, new Date(o.createdAt).toLocaleString()]));
    const csv = rows.map((r) => r.map((v) => `"${String(v ?? "").replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = "orders.csv"; a.click(); URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-primary">Orders</h1>
          <p className="text-sm text-gray-500 mt-0.5">Live order log across all vendors.</p>
        </div>
        <button onClick={exportCsv} className="flex items-center gap-2 border border-gray-200 px-4 py-2 rounded-lg text-sm font-medium text-primary hover:bg-gray-50 cursor-pointer self-start sm:self-auto bg-white">
          <Download className="w-4 h-4" /> Export CSV
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-gray-100 rounded-xl p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 rounded-lg bg-green-50 flex items-center justify-center"><ShoppingCart className="w-5 h-5 text-secondary" /></div>
            <span className="flex items-center gap-1 text-xs font-semibold text-secondary bg-green-50 px-2 py-0.5 rounded-full"><TrendingUp className="w-3 h-3" /> Live</span>
          </div>
          <p className="text-sm text-gray-500">Total Orders</p>
          <p className="text-2xl font-bold text-primary mt-1">{stats.total}</p>
        </div>
        <div className="bg-white border border-gray-100 rounded-xl p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center"><DollarSign className="w-5 h-5 text-blue-500" /></div>
          </div>
          <p className="text-sm text-gray-500">Completed Revenue</p>
          <p className="text-2xl font-bold text-primary mt-1">{fmt2(stats.revenue)}</p>
        </div>
        <div className="bg-white border border-gray-100 rounded-xl p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 rounded-lg bg-purple-50 flex items-center justify-center"><DollarSign className="w-5 h-5 text-purple-500" /></div>
          </div>
          <p className="text-sm text-gray-500">Avg. Order Value</p>
          <p className="text-2xl font-bold text-primary mt-1">{fmt2(stats.avg)}</p>
        </div>
      </div>

      <div className="bg-white border border-gray-100 rounded-xl overflow-hidden">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 px-5 py-4 border-b border-gray-100">
          <p className="text-sm text-gray-500">Use the top search bar to filter orders.</p>
          <div className="sm:ml-auto">
            <select value={status} onChange={(e) => setStatus(e.target.value)} className="border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-700 outline-none focus:border-secondary cursor-pointer">
              <option value="all">All Statuses</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-gray-400 uppercase tracking-wide bg-gray-50 border-b border-gray-100">
                <th className="px-5 py-3 font-medium">Order</th>
                <th className="px-5 py-3 font-medium">Shop</th>
                <th className="px-5 py-3 font-medium hidden md:table-cell">Customer</th>
                <th className="px-5 py-3 font-medium text-right hidden sm:table-cell">Items</th>
                <th className="px-5 py-3 font-medium text-right">Total</th>
                <th className="px-5 py-3 font-medium hidden lg:table-cell">Payment</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="px-5 py-3 font-medium hidden md:table-cell">Date</th>
                <th className="px-5 py-3 font-medium text-right">View</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((o) => (
                <tr key={o._id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                  <td className="px-5 py-4 font-mono text-xs text-gray-600">{o.orderNumber}</td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center shrink-0"><Store className="w-4 h-4 text-indigo-500" /></div>
                      <span className="font-medium text-primary whitespace-nowrap">{o.store?.shopName || "-"}</span>
                    </div>
                  </td>
                  <td className="px-5 py-4 text-gray-600 hidden md:table-cell">{o.customerName}</td>
                  <td className="px-5 py-4 text-right text-gray-600 hidden sm:table-cell">{o.items?.length || 0}</td>
                  <td className="px-5 py-4 text-right font-semibold text-primary">{fmt2(o.grandTotal)}</td>
                  <td className="px-5 py-4 text-gray-600 hidden lg:table-cell capitalize">{o.paymentMethod === "wallet" ? "Digital Wallet" : o.paymentMethod}</td>
                  <td className="px-5 py-4">
                    <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-semibold border ${o.orderStatus === "completed" ? "bg-green-50 text-green-700 border-green-200" : "bg-red-50 text-red-600 border-red-200"}`}>
                      {o.orderStatus}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-gray-500 hidden md:table-cell">{formatDate(o.createdAt)}</td>
                  <td className="px-5 py-4 text-right">
                    <button onClick={() => setSelected(o)} className="p-1.5 rounded-md hover:bg-gray-100 text-gray-400 cursor-pointer inline-flex"><Eye className="w-4 h-4" /></button>
                  </td>
                </tr>
              ))}
              {loading && <tr><td colSpan={9} className="py-10"><Loader className="text-gray-500" /></td></tr>}
              {!loading && filtered.length === 0 && <tr><td colSpan={9} className="px-5 py-14 text-center text-sm text-gray-400">No orders found.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setSelected(null)} />
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-2xl z-10 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
              <div>
                <h3 className="font-semibold text-primary">Order {selected.orderNumber}</h3>
                <p className="text-xs text-gray-400 mt-0.5">{selected.store?.shopName || "-"} · {formatDate(selected.createdAt)}</p>
              </div>
              <button onClick={() => setSelected(null)} className="p-1.5 rounded-md hover:bg-gray-100 text-gray-400 cursor-pointer"><X className="w-4 h-4" /></button>
            </div>
            <div className="p-5 space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
                <div><p className="text-xs text-gray-400">Customer</p><p className="font-medium text-primary mt-0.5">{selected.customerName}</p></div>
                <div><p className="text-xs text-gray-400">Payment</p><p className="font-medium text-primary mt-0.5 capitalize">{selected.paymentMethod === "wallet" ? "Digital Wallet" : selected.paymentMethod}</p></div>
                <div><p className="text-xs text-gray-400">Status</p><p className="font-medium text-primary mt-0.5 capitalize">{selected.orderStatus}</p></div>
                <div><p className="text-xs text-gray-400">Created By</p><p className="font-medium text-primary mt-0.5">{selected.generatedBy?.name || "-"}</p></div>
              </div>
              <div className="border border-gray-100 rounded-xl overflow-hidden">
                <table className="w-full text-sm">
                  <thead><tr className="bg-gray-50 text-left text-xs text-gray-400 uppercase"><th className="px-4 py-2.5 font-medium">Item</th><th className="px-4 py-2.5 font-medium text-right">Qty</th><th className="px-4 py-2.5 font-medium text-right">Price</th><th className="px-4 py-2.5 font-medium text-right">Total</th></tr></thead>
                  <tbody>
                    {(selected.items || []).map((it, idx) => (
                      <tr key={idx} className="border-t border-gray-50">
                        <td className="px-4 py-2.5 text-primary">{it.productName}</td>
                        <td className="px-4 py-2.5 text-right text-gray-600">{it.quantity}</td>
                        <td className="px-4 py-2.5 text-right text-gray-600">{fmt2(it.unitPrice)}</td>
                        <td className="px-4 py-2.5 text-right font-medium text-primary">{fmt2(it.total)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="flex justify-end">
                <div className="w-full sm:w-64 space-y-2 text-sm">
                  <div className="flex justify-between text-gray-500"><span>Subtotal</span><span>{fmt2(selected.subtotal)}</span></div>
                  <div className="flex justify-between text-gray-500"><span>Discount</span><span>- {fmt2(selected.discount)}</span></div>
                  <div className="flex justify-between text-gray-500"><span>Tax</span><span>{fmt2(selected.tax)}</span></div>
                  <div className="flex justify-between font-semibold text-primary border-t border-gray-100 pt-2"><span>Grand Total</span><span>{fmt2(selected.grandTotal)}</span></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrdersManagement;
