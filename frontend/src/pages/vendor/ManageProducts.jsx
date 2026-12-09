import { useEffect, useState } from "react";
import { Link, useOutletContext } from "react-router-dom";
import { Plus, MoreVertical, Package } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import Loader from "../../components/shared/Loader.jsx";
import { getProductsRequest, deleteProductRequest } from "../../features/product/productAPI.js";
import {
  fetchProductsStart, fetchProductsSuccess, fetchProductsFailure,
  deleteProductStart, deleteProductSuccess, deleteProductFailure,
} from "../../features/product/productSlice.js";

const categoryPill = "bg-indigo-50 text-indigo-600 px-2.5 py-1 rounded-md text-xs font-medium";
const stockDot = (stock) => (stock <= 5 ? "bg-red-500" : stock <= 20 ? "bg-amber-400" : "bg-green-500");
const stockText = (stock) => (stock <= 5 ? "text-red-600 font-semibold" : "text-gray-700");

const ManageProducts = () => {
  const dispatch = useDispatch();
  const { products, fetchProductsLoading } = useSelector((state) => state.products);
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [openMenu, setOpenMenu] = useState(null);
  const { globalSearch = "" } = useOutletContext() || {};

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

  useEffect(() => { load(); }, []);

  const categories = ["All", ...new Set(products.map((p) => p.categoryId?.categoryName).filter(Boolean))];
  const q = globalSearch.trim().toLowerCase();
  const filtered = products.filter((p) => {
    const matchCat = categoryFilter === "All" || p.categoryId?.categoryName === categoryFilter;
    const matchQ = !q || [p.name, p.sku, p.categoryId?.categoryName, p.supplierId?.supplierName].some((v) => String(v || "").toLowerCase().includes(q));
    return matchCat && matchQ;
  });

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this product?")) return;
    try {
      dispatch(deleteProductStart());
      const res = await deleteProductRequest(id);
      dispatch(deleteProductSuccess(id));
      toast.success(res.message || "Product deleted.");
      setOpenMenu(null);
    } catch (error) {
      dispatch(deleteProductFailure());
      toast.error(error.response?.data?.error || "Failed to delete product.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-primary">Products</h1>
          <p className="text-sm text-gray-500 mt-0.5">Manage vendor products, pricing, and stock levels.</p>
        </div>
        <div className="flex items-center gap-3 self-start sm:self-auto">
          <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} className="border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-700 outline-none focus:border-secondary focus:ring-2 focus:ring-secondary/20 cursor-pointer bg-white">
            {categories.map((c) => (<option key={c}>{c === "All" ? "All Categories" : c}</option>))}
          </select>
          <Link to={"/vendor/products/add"} className="flex items-center gap-2 bg-secondary hover:bg-secondary/90 text-white px-4 py-2 rounded-lg text-sm font-semibold cursor-pointer transition-colors">
            <Plus className="w-4 h-4" />
            Add Product
          </Link>
        </div>
      </div>

      <div className="bg-white border border-gray-100 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-gray-400 uppercase tracking-wide bg-gray-50 border-b border-gray-100">
                <th className="px-5 py-3 font-medium">Product Name</th>
                <th className="px-5 py-3 font-medium hidden sm:table-cell">Category</th>
                <th className="px-5 py-3 font-medium hidden lg:table-cell">Supplier</th>
                <th className="px-5 py-3 font-medium text-right">Stock</th>
                <th className="px-5 py-3 font-medium text-right">Selling Price</th>
                <th className="px-5 py-3 font-medium text-right">Actions</th>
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
                        <Link to={`/vendor/products/${p._id}`} className="font-medium text-primary hover:text-secondary">{p.name}</Link>
                        <p className="text-xs font-mono text-gray-400 mt-0.5">{p.sku}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4 hidden sm:table-cell">
                    <span className={categoryPill}>{p.categoryId?.categoryName || "-"}</span>
                  </td>
                  <td className="px-5 py-4 text-gray-600 hidden lg:table-cell">{p.supplierId?.supplierName || "-"}</td>
                  <td className="px-5 py-4 text-right">
                    <span className={`flex items-center justify-end gap-1.5 ${stockText(p.stock)}`}>
                      <span className={`w-2 h-2 rounded-full shrink-0 ${stockDot(p.stock)}`} />
                      {p.stock}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-right font-semibold text-primary">Rs {Number(p.sellingPrice || 0).toLocaleString()}</td>
                  <td className="px-5 py-4 text-right">
                    <div className="relative inline-block">
                      <button onClick={() => setOpenMenu(openMenu === p._id ? null : p._id)} className="p-1.5 rounded-md hover:bg-gray-100 text-gray-400 cursor-pointer">
                        <MoreVertical className="w-4 h-4" />
                      </button>
                      {openMenu === p._id && (
                        <div className="absolute right-0 mt-1 w-32 bg-white border border-gray-100 rounded-lg shadow-lg z-10 py-1">
                          <Link to={`/vendor/products/${p._id}`} className="block px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors text-left">View</Link>
                          <Link to={`/vendor/products/${p._id}/edit`} className="block px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors text-left">Edit</Link>
                          <button onClick={() => handleDelete(p._id)} className="w-full text-left px-3 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors">Delete</button>
                        </div>
                      )}
                    </div>
                  </td>
                </tr>
              ))}

              {fetchProductsLoading && (
                <tr><td colSpan={6} className="py-6"><Loader className="text-gray-500" /></td></tr>
              )}

              {!fetchProductsLoading && filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-5 py-14 text-center">
                    <div className="flex flex-col items-center gap-2 text-gray-400">
                      <Package className="w-8 h-8 text-gray-200" />
                      <p className="text-sm">No products found.</p>
                      <Link to="/vendor/products/add" className="text-xs text-secondary hover:underline">+ Add product</Link>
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

export default ManageProducts;
