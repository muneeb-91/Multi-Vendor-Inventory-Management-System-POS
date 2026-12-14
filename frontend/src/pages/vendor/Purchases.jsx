import { useEffect, useState } from "react";
import { Link, useOutletContext } from "react-router-dom";
import { Plus, Calendar, ShoppingBag } from "lucide-react";
import { toast } from "react-toastify";
import { getPurchasesRequest } from "../../features/purchase/purchaseAPI.js";
import { formatDate } from "../../utils/formatDate.js";
import Loader from "../../components/shared/Loader.jsx";

const toInputDate = (d) => d.toISOString().slice(0, 10);

const Purchases = () => {
  const { globalSearch = "" } = useOutletContext() || {};
  const today = new Date();
  const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
  const [startDate, setStartDate] = useState(toInputDate(monthStart));
  const [endDate, setEndDate] = useState(toInputDate(today));
  const [loading, setLoading] = useState(true);
  const [purchases, setPurchases] = useState([]);
  const [summary, setSummary] = useState({ count: 0, totalSpent: 0 });

  useEffect(() => {
    let active = true;
    getPurchasesRequest({ startDate, endDate })
      .then((res) => {
        if (!active) return;
        setPurchases(res.purchases || []);
        setSummary(res.summary || { count: 0, totalSpent: 0 });
      })
      .catch((error) => {
        if (active) toast.error(error.response?.data?.error || "Failed to load purchases.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [startDate, endDate]);

  const q = globalSearch.trim().toLowerCase();
  const filteredPurchases = purchases.filter((p) => {
    if (!q) return true;
    const supplier = (p.supplierName || p.supplierId?.companyName || "").toLowerCase();
    const notes = (p.notes || "").toLowerCase();
    const items = (p.items || []).map((it) => String(it.productName || "").toLowerCase()).join(" ");
    return supplier.includes(q) || notes.includes(q) || items.includes(q);
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-primary">Purchases</h1>
          <p className="text-sm text-gray-500 mt-0.5">Record bulk purchases from suppliers and track your business spending.</p>
        </div>
        <div className="flex flex-col sm:flex-row items-stretch sm:items-end gap-3">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-end gap-3 bg-white border border-gray-100 rounded-xl p-3">
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">From</label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input type="date" value={startDate} onChange={(e) => { setLoading(true); setStartDate(e.target.value); }} className="pl-9 pr-3 py-2.5 border border-gray-200 rounded-lg text-sm text-primary outline-none focus:border-secondary" />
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
          <Link to="/vendor/purchases/add" className="flex shrink-0 items-center justify-center gap-2 bg-secondary hover:bg-secondary/90 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-colors">
            <Plus className="w-4 h-4" /> Add Purchase
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-white border border-gray-100 rounded-xl p-5">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-2">Total Purchases</p>
          <p className="text-3xl font-bold text-primary">{summary.count}</p>
          <p className="text-xs text-gray-400 mt-1">In selected period</p>
        </div>
        <div className="bg-white border border-gray-100 rounded-xl p-5">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-2">Total Spent</p>
          <p className="text-3xl font-bold text-primary">Rs {Number(summary.totalSpent || 0).toLocaleString()}</p>
          <p className="text-xs text-gray-400 mt-1">Business spending in selected period</p>
        </div>
      </div>

      <div className="bg-white border border-gray-100 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-gray-400 uppercase tracking-wide bg-gray-50 border-b border-gray-100">
                <th className="px-5 py-3 font-medium">Date</th>
                <th className="px-5 py-3 font-medium">Supplier</th>
                <th className="px-5 py-3 font-medium hidden md:table-cell">Items</th>
                <th className="px-5 py-3 font-medium text-right">Total</th>
                <th className="px-5 py-3 font-medium hidden lg:table-cell">Notes</th>
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr><td colSpan={5} className="py-6"><Loader className="text-gray-500" /></td></tr>
              )}
              {!loading && filteredPurchases.map((p) => (
                <tr key={p._id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                  <td className="px-5 py-4 text-gray-700">{p.purchaseDate ? formatDate(p.purchaseDate) : "-"}</td>
                  <td className="px-5 py-4 font-medium text-primary">{p.supplierName || p.supplierId?.companyName || "-"}</td>
                  <td className="px-5 py-4 text-gray-600 hidden md:table-cell">
                    {p.items?.map((it) => `${it.productName} x${it.quantity}`).join(", ")}
                  </td>
                  <td className="px-5 py-4 text-right font-semibold text-primary">Rs {Number(p.totalAmount || 0).toLocaleString()}</td>
                  <td className="px-5 py-4 text-gray-500 hidden lg:table-cell">{p.notes || "-"}</td>
                </tr>
              ))}
              {!loading && filteredPurchases.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-5 py-14 text-center">
                    <div className="flex flex-col items-center gap-2 text-gray-400">
                      <ShoppingBag className="w-8 h-8 text-gray-200" />
                      <p className="text-sm">No purchases found for this period.</p>
                      <Link to="/vendor/purchases/add" className="text-xs text-secondary hover:underline">+ Record a purchase</Link>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Purchases;

