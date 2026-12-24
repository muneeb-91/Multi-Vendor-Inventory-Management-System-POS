import { useEffect, useState } from "react";
import { Link, useOutletContext } from "react-router-dom";
import { Package } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import Loader from "../../components/shared/Loader.jsx";
import { getProductsRequest } from "../../features/product/productAPI.js";
import { fetchProductsStart, fetchProductsSuccess, fetchProductsFailure } from "../../features/product/productSlice.js";

const categoryPill = "bg-indigo-50 text-indigo-600 px-2.5 py-1 rounded-md text-xs font-medium";
const stockDot = (stock) => (stock <= 5 ? "bg-red-500" : stock <= 20 ? "bg-amber-400" : "bg-green-500");
const stockText = (stock) => (stock <= 5 ? "text-red-600 font-semibold" : "text-gray-700");

const ManagerManageProducts = () => {
  const dispatch = useDispatch();
  const { products, fetchProductsLoading } = useSelector((state) => state.products);
  const [categoryFilter, setCategoryFilter] = useState("All");
  const { globalSearch = "" } = useOutletContext() || {};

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

  const categories = ["All", ...new Set(products.map((p) => p.categoryId?.categoryName).filter(Boolean))];
  const q = globalSearch.trim().toLowerCase();
  const filtered = products.filter((p) => {
    const matchCat = categoryFilter === "All" || p.categoryId?.categoryName === categoryFilter;
    const matchQ = !q || [p.name, p.sku, p.categoryId?.categoryName, p.supplierId?.companyName, p.supplierId?.supplierName].some((v) => String(v || "").toLowerCase().includes(q));
    return matchCat && matchQ;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-primary">Products</h1>
          <p className="text-sm text-gray-500 mt-0.5">View vendor products, pricing, and stock levels.</p>
        </div>
        <div>
          <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} className="border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-700 outline-none focus:border-secondary focus:ring-2 focus:ring-secondary/20 cursor-pointer bg-white">
            {categories.map((c) => (<option key={c}>{c === "All" ? "All Categories" : c}</option>))}
          </select>
        </div>
      </div>

      <div className="bg-white border border-gray-100 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-gray-400 uppercase tracking-wide bg-gray-50 border-b border-gray-100">
                <th className="px-5 py-3 font-medium">Product Name</th>
                <th className="px-5 py-3 font-medium hidden sm:table-cell">Category</th>
                 <th className="px-5 py-3 font-medium">Supplier</th>
                <th className="px-5 py-3 font-medium text-right">Stock</th>
                <th className="px-5 py-3 font-medium text-right">Selling Price</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => (
                <tr key={p._id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg bg-indigo-50 flex items-center justify-center shrink-0">
                        <Package className="w-4 h-4 text-indigo-500" />
                      </div>
                      <div>
                        <Link to={`/manager/products/${p._id}`} className="font-medium text-primary hover:text-secondary">{p.name}</Link>
                        <p className="text-xs font-mono text-gray-400 mt-0.5">{p.sku || "-"}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4 hidden sm:table-cell"><span className={categoryPill}>{p.categoryId?.categoryName || "-"}</span></td>
                   <td className="px-5 py-4 text-gray-600">{p.supplierId?.companyName || p.supplierId?.supplierName || "-"}</td>
                  <td className="px-5 py-4 text-right">
                    <span className={`flex items-center justify-end gap-1.5 ${stockText(p.stock)}`}>
                      <span className={`w-2 h-2 rounded-full shrink-0 ${stockDot(p.stock)}`} />
                      {p.stock}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-right font-semibold text-primary">Rs {Number(p.sellingPrice || 0).toLocaleString()}</td>
                </tr>
              ))}
              {fetchProductsLoading && (<tr><td colSpan={5} className="py-6"><Loader className="text-gray-500" /></td></tr>)}
              {!fetchProductsLoading && filtered.length === 0 && (
                <tr><td colSpan={5} className="px-5 py-12 text-center text-sm text-gray-400">No products found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ManagerManageProducts;

