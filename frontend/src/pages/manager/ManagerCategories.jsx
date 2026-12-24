import { useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { Tag, Lock } from "lucide-react";
import { toast } from "react-toastify";

import Loader from "../../components/shared/Loader.jsx";
import Pagination from "../../components/shared/Pagination.jsx";
import { formatDate } from "../../utils/formatDate.js";
import { getAllCategoriesRequest } from "../../features/category/categoryAPI.js";
import { getProductsRequest } from "../../features/product/productAPI.js";

const ManagerCategories = () => {
  const { globalSearch = "" } = useOutletContext() || {};
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [pageState, setPageState] = useState({ key: "", page: 1 });
  const [status, setStatus] = useState("all");
  const [loading, setLoading] = useState(true);

  const queryKey = `${globalSearch}|${status}`;
  const page = pageState.key === queryKey ? pageState.page : 1;
  const setPage = (next) => setPageState({ key: queryKey, page: next });

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        setLoading(true);
        const [cRes, pRes] = await Promise.all([
          getAllCategoriesRequest({ page, limit: 5, search: globalSearch, status }),
          getProductsRequest(),
        ]);
        if (!active) return;
        setCategories(cRes.categories || []);
        setPagination(cRes.pagination);
        setProducts(pRes.products || []);
      } catch (error) {
        if (active) {
          toast.error(error.response?.data?.error || "Failed to load categories.");
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [page, status, globalSearch]);

  const productCount = (id) =>
    products.filter((p) => String(p.categoryId?._id || p.categoryId) === String(id)).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-primary">Categories</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            Browse product classifications and product counts.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg bg-gray-100 text-xs font-semibold text-gray-500 self-start sm:self-auto">
          <Lock className="w-3.5 h-3.5" /> Read-only
        </span>
      </div>

      <div className="bg-white border border-gray-100 rounded-xl overflow-hidden">
        <div className="flex items-center gap-3 px-5 py-4 border-b border-gray-100">
          <p className="text-sm text-gray-500">Use the top search bar to filter categories.</p>
          <div className="ml-auto p-1.5 rounded-lg border border-gray-200 hover:bg-gray-50 text-gray-500 cursor-pointer">
            <select
              value={status}
              className="text-sm text-gray-600 bg-transparent outline-none"
              onChange={(e) => setStatus(e.target.value)}
            >
              <option value="all">All</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-gray-400 uppercase tracking-wide bg-gray-50 border-b border-gray-100">
                <th className="px-5 py-3 font-medium">Category Name</th>
                <th className="px-5 py-3 font-medium hidden md:table-cell">
                  Description
                </th>
                <th className="px-5 py-3 font-medium text-right">Products</th>
                <th className="px-5 py-3 font-medium hidden sm:table-cell">
                  Created Date
                </th>
                <th className="px-5 py-3 font-medium hidden sm:table-cell">
                  Status
                </th>
              </tr>
            </thead>
            <tbody>
              {categories?.map((category) => (
                <tr
                  key={category?._id}
                  className="border-b border-gray-50 hover:bg-gray-50 transition-colors"
                >
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg flex items-center justify-center text-sm font-bold shrink-0 bg-secondary/80 text-tertiary">
                        {category?.categoryName?.charAt(0).toUpperCase()}
                      </div>
                      <span className="font-semibold text-primary">
                        {category?.categoryName}
                      </span>
                    </div>
                  </td>

                  <td className="px-5 py-4 text-gray-500 hidden md:table-cell max-w-xs truncate">
                    {category?.description}
                  </td>

                  <td className="px-5 py-4 text-right font-semibold text-primary">
                    {productCount(category?._id)}
                  </td>

                  <td className="px-5 py-4 font-mono text-xs text-gray-500 hidden sm:table-cell">
                    {formatDate(category?.createdAt)}
                  </td>

                  <td className="px-5 py-4 hidden sm:table-cell">
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${
                      category?.status === "active"
                        ? "bg-green-50 text-green-700 border-green-200"
                        : "bg-gray-50 text-gray-500 border-gray-200"
                    }`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${category?.status === "active" ? "bg-green-500" : "bg-gray-400"}`} />
                      {category?.status === "active" ? "Active" : "Inactive"}
                    </span>
                  </td>
                </tr>
              ))}

              {loading && (
                <tr>
                  <td colSpan={5} className="py-5">
                    <Loader className="text-gray-500" />
                  </td>
                </tr>
              )}

              {!loading && categories?.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-5 py-14 text-center">
                    <div className="flex flex-col items-center gap-2 text-gray-400">
                      <Tag className="w-8 h-8 text-gray-200" />
                      <p className="text-sm">No Categories found.</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <Pagination pagination={pagination} onPageChange={setPage} />
      </div>
    </div>
  );
};

export default ManagerCategories;
