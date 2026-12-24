import { useEffect, useState } from "react";
import { Link, useOutletContext } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import { AlertTriangle, Package } from "lucide-react";
import Loader from "../../components/shared/Loader.jsx";
import { getProductsRequest } from "../../features/product/productAPI.js";
import { fetchProductsStart, fetchProductsSuccess, fetchProductsFailure } from "../../features/product/productSlice.js";

const LOW_STOCK_LIMIT = 5;

const ManagerStockAlerts = () => {
  const dispatch = useDispatch();
  const { products, fetchProductsLoading } = useSelector((state) => state.products);
  const { globalSearch = "" } = useOutletContext() || {};
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    const load = async () => {
      try {
        dispatch(fetchProductsStart());
        const res = await getProductsRequest();
        dispatch(fetchProductsSuccess(res.products || []));
      } catch (error) {
        dispatch(fetchProductsFailure());
        toast.error(error.response?.data?.error || "Failed to load products.");
      }
    };
    load();
  }, [dispatch]);

  const q = globalSearch.trim().toLowerCase();
  const alerts = products
    .filter((p) => Number(p.stock ?? 0) <= LOW_STOCK_LIMIT)
    .filter((p) => (filter === "all" || (filter === "out" && Number(p.stock ?? 0) <= 0) || (filter === "low" && Number(p.stock ?? 0) > 0)))
    .filter((p) => !q || [p.name, p.sku, p.categoryId?.categoryName].some((v) => String(v || "").toLowerCase().includes(q)));

  const outCount = products.filter((p) => Number(p.stock ?? 0) <= 0).length;
  const lowCount = products.filter((p) => Number(p.stock ?? 0) > 0 && Number(p.stock ?? 0) <= LOW_STOCK_LIMIT).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-primary">Stock Alerts</h1>
          <p className="text-sm text-gray-500 mt-0.5">Products at or below {LOW_STOCK_LIMIT} units.</p>
        </div>
        <Link to="/manager/products" className="text-sm text-secondary hover:underline font-medium">
          View All Products
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-white border border-gray-100 rounded-xl p-5 flex items-center justify-between">
          <div>
            <p className="text-xs text-gray-400 uppercase tracking-wide">Out of Stock</p>
            <p className="text-3xl font-bold text-red-600 mt-1">{fetchProductsLoading ? "—" : outCount}</p>
          </div>
          <div className="w-10 h-10 rounded-lg bg-red-50 flex items-center justify-center">
            <AlertTriangle className="w-5 h-5 text-red-500" />
          </div>
        </div>
        <div className="bg-white border border-gray-100 rounded-xl p-5 flex items-center justify-between">
          <div>
            <p className="text-xs text-gray-400 uppercase tracking-wide">Low Stock</p>
            <p className="text-3xl font-bold text-amber-600 mt-1">{fetchProductsLoading ? "—" : lowCount}</p>
          </div>
          <div className="w-10 h-10 rounded-lg bg-amber-50 flex items-center justify-center">
            <Package className="w-5 h-5 text-amber-500" />
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {[
          { key: "all", label: `All Alerts (${outCount + lowCount})` },
          { key: "out", label: `Out of Stock (${outCount})` },
          { key: "low", label: `Low Stock (${lowCount})` },
        ].map(({ key, label }) => (
          <button
            key={key}
            onClick={() => setFilter(key)}
            className={`px-3.5 py-2 rounded-lg text-sm font-medium cursor-pointer transition-colors ${
              filter === key ? "bg-secondary text-white" : "bg-white border border-gray-200 text-gray-600 hover:bg-gray-50"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="bg-white border border-gray-100 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-gray-400 uppercase tracking-wide bg-gray-50 border-b border-gray-100">
                <th className="px-5 py-3 font-medium">Product</th>
                <th className="px-5 py-3 font-medium hidden sm:table-cell">Category</th>
                <th className="px-5 py-3 font-medium text-right">Stock</th>
                <th className="px-5 py-3 font-medium text-right">Status</th>
              </tr>
            </thead>
            <tbody>
              {alerts.map((p) => {
                const stock = Number(p.stock ?? 0);
                return (
                  <tr key={p._id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                    <td className="px-5 py-4">
                      <Link to={`/manager/products/${p._id}`} className="font-medium text-primary hover:text-secondary">
                        {p.name}
                      </Link>
                      <p className="text-xs font-mono text-gray-400 mt-0.5">{p.sku || "No SKU"}</p>
                    </td>
                    <td className="px-5 py-4 text-gray-600 hidden sm:table-cell">{p.categoryId?.categoryName || "-"}</td>
                    <td className={`px-5 py-4 text-right font-semibold ${stock <= 0 ? "text-red-600" : "text-amber-600"}`}>
                      {stock}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <span className={`px-2.5 py-1 rounded-lg text-xs font-semibold ${stock <= 0 ? "bg-red-50 text-red-600" : "bg-amber-50 text-amber-600"}`}>
                        {stock <= 0 ? "Out of Stock" : "Low Stock"}
                      </span>
                    </td>
                  </tr>
                );
              })}
              {fetchProductsLoading && (<tr><td colSpan={4} className="py-8"><Loader className="text-gray-500" /></td></tr>)}
              {!fetchProductsLoading && alerts.length === 0 && (
                <tr><td colSpan={4} className="px-5 py-12 text-center text-sm text-gray-400">No stock alerts in this view.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ManagerStockAlerts;
