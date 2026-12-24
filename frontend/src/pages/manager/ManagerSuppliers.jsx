import { useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { Building2, MapPin, Lock } from "lucide-react";
import { toast } from "react-toastify";

import Loader from "../../components/shared/Loader.jsx";
import Pagination from "../../components/shared/Pagination.jsx";
import { supplierStats } from "../../data/index.js";
import { getAllSuppliersRequest } from "../../features/supplier/supplierAPI.js";
import { getProductsRequest } from "../../features/product/productAPI.js";

const ManagerSuppliers = () => {
  const { globalSearch = "" } = useOutletContext() || {};
  const [suppliers, setSuppliers] = useState([]);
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
        const [sRes, pRes] = await Promise.all([
          getAllSuppliersRequest({ page, limit: 5, search: globalSearch, status }),
          getProductsRequest(),
        ]);
        if (!active) return;
        setSuppliers(sRes.suppliers || []);
        setPagination(sRes.pagination);
        setProducts(pRes.products || []);
      } catch (error) {
        if (active) {
          toast.error(error.response?.data?.error || "Failed to load suppliers.");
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
    products.filter((p) => String(p.supplierId?._id || p.supplierId) === String(id)).length;

  const totalSuppliers = suppliers.length;
  const activeSuppliers = suppliers.filter((supplier) => supplier.status === "active").length;
  const inactiveSuppliers = suppliers.filter((supplier) => supplier.status === "inactive").length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-primary">Suppliers</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            Browse your product supply chain and vendor contacts.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg bg-gray-100 text-xs font-semibold text-gray-500 self-start sm:self-auto">
          <Lock className="w-3.5 h-3.5" /> Read-only
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        {supplierStats.map((card) => {
          let value = 0;
          if (card.label === "Total Suppliers") value = totalSuppliers;
          if (card.label === "Active") value = activeSuppliers;
          if (card.label === "Inactive") value = inactiveSuppliers;

          return (
            <div key={card.label} className="bg-white border border-gray-100 rounded-xl p-4">
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs text-gray-400">{card.label}</p>
                <div className={`w-8 h-8 rounded-lg ${card.bg} flex items-center justify-center`}>
                  <card.icon className={`w-4 h-4 ${card.ic}`} />
                </div>
              </div>
              <p className="text-2xl font-bold text-primary">{value}</p>
            </div>
          );
        })}
      </div>

      <div className="bg-white border border-gray-100 rounded-xl overflow-hidden">
        <div className="flex items-center gap-3 px-5 py-4 border-b border-gray-100">
          <p className="text-sm text-gray-500">Use the top search bar to filter suppliers.</p>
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
                <th className="px-5 py-3 font-medium">Supplier</th>
                <th className="px-5 py-3 font-medium hidden md:table-cell">
                  Contact
                </th>
                <th className="px-5 py-3 font-medium hidden lg:table-cell">
                  Address
                </th>
                <th className="px-5 py-3 font-medium text-right">Products</th>
                <th className="px-5 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {suppliers?.map((supplier) => (
                <tr
                  key={supplier?._id}
                  className="border-b border-gray-50 hover:bg-gray-50/70 transition-colors"
                >
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg flex items-center justify-center text-sm font-bold shrink-0 bg-secondary/80 text-tertiary">
                        {(supplier?.companyName || supplier?.supplierName || "?").charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="font-semibold text-primary leading-tight">
                          {supplier?.companyName || supplier?.supplierName || "-"}
                        </p>
                        <p className="text-xs text-gray-400 mt-0.5 hidden sm:block">
                          {supplier?.companyEmail || supplier?.email || "-"}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="px-5 py-4 hidden md:table-cell">
                    <p className="text-xs text-gray-600">
                      {supplier?.contactPerson || "-"}
                    </p>
                    <p className="text-xs text-gray-400 mt-0.5">
                      {supplier?.phone}
                    </p>
                  </td>

                  <td className="px-5 py-4 hidden lg:table-cell">
                    <div className="flex items-center gap-1.5 text-xs text-gray-600">
                      <MapPin className="w-3 h-3 text-gray-400 shrink-0" />
                      {supplier?.address}
                    </div>
                  </td>

                  <td className="px-5 py-4 text-right font-semibold text-primary">
                    {productCount(supplier?._id)}
                  </td>

                  <td className="px-5 py-4">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${
                        supplier?.status === "active"
                          ? "bg-green-50 text-green-700 border-green-200"
                          : "bg-gray-50 text-gray-500 border-gray-200"
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${supplier?.status === "active" ? "bg-green-500" : "bg-gray-400"}`}
                      />
                      {supplier?.status === "active" ? "Active" : "Inactive"}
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

              {!loading && suppliers?.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-5 py-14 text-center">
                    <div className="flex flex-col items-center gap-2 text-gray-400">
                      <Building2 className="w-8 h-8 text-gray-200" />
                      <p className="text-sm">No suppliers found.</p>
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

export default ManagerSuppliers;
