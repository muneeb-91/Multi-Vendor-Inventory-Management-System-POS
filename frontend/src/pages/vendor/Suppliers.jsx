import { useEffect, useState } from "react";
import {
  Plus,

  Building2,
  MapPin,
  MoreVertical,
} from "lucide-react";
import { Link, useOutletContext } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import EditSupplierModal from "../../modals/EditSupplierModal";
import { toast } from "react-toastify";
import {
  fetchSuppliersStart,
  fetchSuppliersSuccess,
  fetchSuppliersFailure,
  toggleSupplierStatusStart,
  toggleSupplierStatusSuccess,
  toggleSupplierStatusFailure,
  deleteSupplierStart,
  deleteSupplierSuccess,
  deleteSupplierFailure,
} from "../../features/supplier/supplierSlice";
import { supplierStats } from "../../data/index.js";
import {
  getAllSuppliersRequest,
  toggleSupplierStatusRequest,
  deleteSupplierRequest,
} from "../../features/supplier/supplierAPI";

import Pagination from "../../components/shared/Pagination";
import { getProductsRequest } from "../../features/product/productAPI.js";

const Suppliers = () => {
  const { globalSearch = "" } = useOutletContext() || {};
  const dispatch = useDispatch();
  const [currentPage, setCurrentPage] = useState(1);
  const [status, setStatus] = useState("all");
  const [openMenu, setOpenMenu] = useState(null);
  const [editingSupplier, setEditingSupplier] = useState(null);
  const [products, setProducts] = useState([]);

  const { suppliers, pagination } = useSelector(
    (state) => state.suppliers,
  );

  const totalSuppliers = suppliers.length;

  const activeSuppliers = suppliers.filter(
    (supplier) => supplier.status === "active",
  ).length;

  const inactiveSuppliers = suppliers.filter(
    (supplier) => supplier.status === "inactive",
  ).length;

  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  const handleToggleStatus = async (supplierId) => {
    try {
      dispatch(toggleSupplierStatusStart());
      const res = await toggleSupplierStatusRequest(supplierId);
      dispatch(
        toggleSupplierStatusSuccess({
          supplierId: res.supplierId,
          status: res.status,
        }),
      );
      toast.success(res.message);
      setOpenMenu(null);
    } catch (error) {
      dispatch(toggleSupplierStatusFailure());
      console.log(error);
      toast.error(error.response?.data?.error || "Something went wrong.");
    }
  };

  const handleDeleteSupplier = async (supplierId) => {
    if (!window.confirm("Are you sure you want to delete this supplier?")) return;
    try {
      dispatch(deleteSupplierStart());
      const res = await deleteSupplierRequest(supplierId);
      dispatch(deleteSupplierSuccess(supplierId));
      toast.success(res.message || "Supplier deleted successfully.");
      setOpenMenu(null);
    } catch (error) {
      dispatch(deleteSupplierFailure());
      console.log(error);
      toast.error(error.response?.data?.error || "Something went wrong.");
    }
  };

  useEffect(() => {
    const loadProducts = async () => {
      try {
        const res = await getProductsRequest();
        setProducts(res.products || []);
      } catch (error) {
        toast.error(error.response?.data?.error || "Failed to load products.");
      }
    };
    loadProducts();
  }, []);

  const productCount = (id) =>
    products.filter((p) => String(p.supplierId?._id || p.supplierId) === String(id)).length;

  useEffect(() => {
    const id = setTimeout(() => setCurrentPage(1), 0);
    return () => clearTimeout(id);
  }, [globalSearch, status]);

  useEffect(() => {
    const getSuppliers = async () => {
      try {
        dispatch(fetchSuppliersStart());

        const res = await getAllSuppliersRequest({
          page: currentPage,
          limit: 5,
          search: globalSearch,
          status,
        });

        dispatch(
          fetchSuppliersSuccess({
            suppliers: res.suppliers,
            pagination: res.pagination,
          }),
        );
      } catch (error) {
        dispatch(fetchSuppliersFailure());
        toast.error(error.response?.data?.error || "Something went wrong.");
      }
    };

    getSuppliers();
  }, [dispatch, currentPage, globalSearch, status]);

  return (
    <>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-primary">Suppliers</h1>
            <p className="text-sm text-gray-500 mt-0.5">
              Manage your product supply chain and vendor contacts.
            </p>
          </div>
          <Link
            to="/vendor/suppliers/add"
            className="self-start sm:self-auto flex items-center gap-2 bg-secondary hover:bg-secondary/90 text-white px-4 py-2.5 rounded-lg text-sm font-semibold cursor-pointer transition-colors"
          >
            <Plus className="w-4 h-4" /> Add Supplier
          </Link>
        </div>

        {/* Stat Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          {supplierStats.map((card) => {
            let value = 0;

            if (card.label === "Total Suppliers") {
              value = totalSuppliers;
            }
            if (card.label === "Active") {
              value = activeSuppliers;
            }
            if (card.label === "Inactive") {
              value = inactiveSuppliers;
            }
            
            return (
              <div
                key={card.label}
                className="bg-white border border-gray-100 rounded-xl p-4"
              >
                <div className="flex items-center justify-between mb-2">
                  <p className="text-xs text-gray-400">{card.label}</p>
                  <div
                    className={`w-8 h-8 rounded-lg ${card.bg} flex items-center justify-center`}
                  >
                    <card.icon className={`w-4 h-4 ${card.ic}`} />
                  </div>
                </div>
                <p className="text-2xl font-bold text-primary">{value}</p>
              </div>
            );
          })}
        </div>

        {/* Table Card */}
        <div className="bg-white border border-gray-100 rounded-xl overflow-hidden">
          {/* Filter bar */}
          <div className="flex items-center gap-3 px-5 py-4 border-b border-gray-100">
            <p className="text-sm text-gray-500">Use the top search bar to filter suppliers.</p>
            <div className="ml-auto p-1.5 rounded-lg border border-gray-200 hover:bg-gray-50 text-gray-500 cursor-pointer">
              <select
                value={status}
                className="text-sm text-gray-600 bg-transparent outline-none"
                onChange={(e) => {
                  setStatus(e.target.value);
                  setCurrentPage(1);
                }}
              >
                <option value="all">All</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          </div>

          {/* Table */}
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
                  <th className="px-5 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {suppliers?.map((supplier) => {
                  return (
                    <tr
                      key={supplier?._id}
                      className="border-b border-gray-50 hover:bg-gray-50/70 transition-colors"
                    >
                      {/* Name + avatar */}
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-9 h-9 rounded-lg flex items-center justify-center text-sm font-bold shrink-0 bg-secondary/80 text-tertiary `}
                          >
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

                      {/* Contact */}
                      <td className="px-5 py-4 hidden md:table-cell">
                        <p className="text-xs text-gray-600">
                          {supplier?.contactPerson || "-"}
                        </p>
                        <p className="text-xs text-gray-400 mt-0.5">
                          {supplier?.phone}
                        </p>
                      </td>

                      {/* Address */}
                      <td className="px-5 py-4 hidden lg:table-cell">
                        <div className="flex items-center gap-1.5 text-xs text-gray-600">
                          <MapPin className="w-3 h-3 text-gray-400 shrink-0" />
                          {supplier?.address}
                        </div>
                      </td>

                      {/* Products */}
                      <td className="px-5 py-4 text-right font-semibold text-primary">
                        {productCount(supplier?._id)}
                      </td>

                      {/* Status */}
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
                          {supplier?.status === "active"
                            ? "Active"
                            : "Inactive"}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="px-5 py-4 text-right">
                        <div className="relative inline-block">
                          <button
                            onClick={() =>
                              setOpenMenu(
                                openMenu === supplier?._id
                                  ? null
                                  : supplier?._id,
                              )
                            }
                            className="p-1.5 rounded-md hover:bg-gray-100 text-gray-400 cursor-pointer"
                          >
                            <MoreVertical className="w-4 h-4" />
                          </button>
                          {openMenu === supplier?._id && (
                            <div className="absolute right-0 mt-1 w-32 bg-white border border-gray-100 rounded-lg shadow-lg z-10 py-1">
                              <button
                                onClick={() => setEditingSupplier(supplier)}
                                className="w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                              >
                                Edit
                              </button>
                              <button
                                onClick={() =>
                                  handleToggleStatus(supplier?._id)
                                }
                                className={`w-full text-left px-3 py-2 text-sm transition-colors ${
                                  supplier?.status === "active"
                                    ? "text-red-600 hover:bg-red-50"
                                    : "text-green-600 hover:bg-green-50"
                                }`}
                              >
                                {supplier?.status === "active"
                                  ? "Inactivate"
                                  : "Activate"}
                              </button>
                              <button
                                onClick={() =>
                                  handleDeleteSupplier(supplier?._id)
                                }
                                className="w-full text-left px-3 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
                              >
                                Delete
                              </button>
                            </div>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}

                {suppliers?.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-5 py-14 text-center">
                      <div className="flex flex-col items-center gap-2 text-gray-400">
                        <Building2 className="w-8 h-8 text-gray-200" />
                        <p className="text-sm">No suppliers found.</p>
                        <Link
                          to="/vendor/suppliers/add"
                          className="text-xs text-secondary hover:underline"
                        >
                          + Add supplier
                        </Link>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
            {editingSupplier && (
              <EditSupplierModal
                onClose={() => {
                  setEditingSupplier(null);
                  setOpenMenu(!openMenu);
                }}
                supplier={editingSupplier}
              />
            )}
          </div>

          {/* Pagination */}
          <Pagination pagination={pagination} onPageChange={handlePageChange} />
        </div>
      </div>
    </>
  );
};

export default Suppliers;
