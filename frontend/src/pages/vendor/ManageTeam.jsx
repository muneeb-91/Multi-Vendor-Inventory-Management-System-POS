import { useEffect, useState } from "react";
import { Plus, Users, MoreVertical, Loader2 } from "lucide-react";
import { Link, useOutletContext } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";

import {
  managerStatuses,
  managerStatusStyle,
  managerStatusDot,
} from "../../data";
import Pagination from "../../components/shared/Pagination";
import EditManagerModal from "../../modals/EditManagerModal";
import ForgotManagerPasswordFlow from "../../modals/ForgotManagerPasswordFlow.jsx";
import {
  fetchManagersStart,
  fetchManagersSuccess,
  fetchManagersFailure,
  toggleManagerStatusStart,
  toggleManagerStatusSuccess,
  toggleManagerStatusFailure,
  deleteManagerStart,
  deleteManagerSuccess,
  deleteManagerFailure,
} from "../../features/manager/managerSlice";
import {
  getAllManagersRequest,
  toggleManagerStatusRequest,
  deleteManagerRequest,
} from "../../features/manager/managerAPI";

const PAGE_SIZE = 5;

const AVATAR_COLORS = [
  "bg-indigo-100 text-indigo-600",
  "bg-green-100 text-green-700",
  "bg-amber-100 text-amber-700",
  "bg-purple-100 text-purple-600",
  "bg-blue-100 text-blue-600",
];

const getInitials = (name = "") => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "M";
  return parts
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join("");
};

const colorFor = (key = "") => {
  const sum = [...key].reduce((acc, char) => acc + char.charCodeAt(0), 0);
  return AVATAR_COLORS[sum % AVATAR_COLORS.length];
};

const statusLabel = (status) =>
  status === "active" ? "Active" : "Suspended";

const ManageTeam = () => {
  const { globalSearch = "" } = useOutletContext() || {};
  const dispatch = useDispatch();

  const { managers, fetchManagersLoading } = useSelector(
    (state) => state.managers,
  );

  const [statusFilter, setStatusFilter] = useState("All Status");
  const [currentPage, setCurrentPage] = useState(1);
  const [openMenu, setOpenMenu] = useState(null);
  const [editingManager, setEditingManager] = useState(null);
  const [forgotManager, setForgotManager] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        dispatch(fetchManagersStart());
        const res = await getAllManagersRequest();
        dispatch(fetchManagersSuccess(res.managers || []));
      } catch (error) {
        dispatch(fetchManagersFailure());
        toast.error(error.response?.data?.error || "Something went wrong.");
      }
    };

    load();
  }, [dispatch]);

  const search = globalSearch.trim().toLowerCase();

  const filtered = managers.filter((manager) => {
    const matchesStatus =
      statusFilter === "All Status" ||
      manager.status === statusFilter.toLowerCase();
    const email = manager.userId?.email || "";
    const matchesSearch =
      !search ||
      manager.name?.toLowerCase().includes(search) ||
      email.toLowerCase().includes(search) ||
      manager.phone?.toLowerCase().includes(search);
    return matchesStatus && matchesSearch;
  });

  const totalItems = filtered.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * PAGE_SIZE;
  const pageItems = filtered.slice(startIndex, startIndex + PAGE_SIZE);

  const pagination = {
    currentPage: safePage,
    totalPages,
    totalItems,
    limit: PAGE_SIZE,
  };

  const activeCount = managers.filter((m) => m.status === "active").length;

  const handleToggleStatus = async (managerId) => {
    try {
      dispatch(toggleManagerStatusStart());
      const res = await toggleManagerStatusRequest(managerId);
      dispatch(
        toggleManagerStatusSuccess({
          managerId,
          status: res.manager?.status || "active",
        }),
      );
      toast.success(res.message);
      setOpenMenu(null);
    } catch (error) {
      dispatch(toggleManagerStatusFailure());
      toast.error(error.response?.data?.error || "Something went wrong.");
    }
  };

  const handleDelete = async (managerId) => {
    if (!window.confirm("Are you sure you want to remove this manager?")) return;
    try {
      dispatch(deleteManagerStart());
      const res = await deleteManagerRequest(managerId);
      dispatch(deleteManagerSuccess(managerId));
      toast.success(res.message || "Manager removed successfully.");
      setOpenMenu(null);
    } catch (error) {
      dispatch(deleteManagerFailure());
      toast.error(error.response?.data?.error || "Something went wrong.");
    }
  };

  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      <p className="text-sm text-gray-400">
        <span className="text-gray-500">Vendors</span>{" "}
        <span className="text-gray-300 mx-1">›</span>{" "}
        <span className="text-primary font-medium">Managers</span>
      </p>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-primary">Vendor Managers</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            Manage the managers who operate your shop portal.
          </p>
        </div>
        <Link
          to="/vendor/managers/add"
          className="self-start sm:self-auto flex items-center gap-2 bg-secondary hover:bg-secondary/90 text-white px-4 py-2.5 rounded-lg text-sm font-semibold cursor-pointer transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add Manager
        </Link>
      </div>

      {/* Content grid */}
      <div className="flex flex-col sm:flex-row gap-5 items-start">
        {/* Stat card */}
        <div className="w-full sm:w-56 shrink-0 bg-white border border-gray-100 rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest">
              Total Managers
            </p>
            <div className="w-9 h-9 rounded-lg bg-green-50 flex items-center justify-center">
              <Users className="w-4 h-4 text-secondary" />
            </div>
          </div>
          <p className="text-4xl font-bold text-primary">{managers.length}</p>
          <p className="text-xs text-gray-400 mt-2">
            {activeCount} active · {managers.length - activeCount} suspended
          </p>
        </div>

        {/* Table card */}
        <div className="flex-1 min-w-0 bg-white border border-gray-100 rounded-xl overflow-hidden">
          {/* Table header row */}
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
            <h2 className="font-semibold text-primary">All Personnel</h2>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm text-gray-600 outline-none focus:border-secondary cursor-pointer bg-white"
            >
              {managerStatuses.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-gray-400 uppercase tracking-wide bg-gray-50 border-b border-gray-100">
                  <th className="px-5 py-3 font-medium">Name</th>
                  <th className="px-5 py-3 font-medium hidden sm:table-cell">
                    Email
                  </th>
                  <th className="px-5 py-3 font-medium hidden md:table-cell">
                    Phone
                  </th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {fetchManagersLoading && managers.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-5 py-14 text-center">
                      <span className="inline-flex items-center gap-2 text-sm text-gray-500">
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Loading managers...
                      </span>
                    </td>
                  </tr>
                )}

                {pageItems.map((manager) => {
                  const label = statusLabel(manager.status);
                  const email = manager.userId?.email || "—";
                  return (
                    <tr
                      key={manager._id}
                      className="border-b border-gray-50 hover:bg-gray-50 transition-colors"
                    >
                      {/* Name */}
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${colorFor(
                              manager._id || manager.name,
                            )}`}
                          >
                            {getInitials(manager.name)}
                          </div>
                          <span className="font-medium text-primary">
                            {manager.name}
                          </span>
                        </div>
                      </td>

                      {/* Email */}
                      <td className="px-5 py-4 text-gray-500 hidden sm:table-cell">
                        {email}
                      </td>

                      {/* Phone */}
                      <td className="px-5 py-4 text-gray-500 hidden md:table-cell">
                        {manager.phone || "—"}
                      </td>

                      {/* Status */}
                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${managerStatusStyle(
                            label,
                          )}`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${managerStatusDot(
                              label,
                            )}`}
                          />
                          {label}
                        </span>
                      </td>

                      {/* 3-dot actions */}
                      <td className="px-5 py-4 text-right">
                        <div className="relative inline-block">
                          <button
                            onClick={() =>
                              setOpenMenu(
                                openMenu === manager._id ? null : manager._id,
                              )
                            }
                            className="p-1.5 rounded-md hover:bg-gray-100 text-gray-400 cursor-pointer"
                          >
                            <MoreVertical className="w-4 h-4" />
                          </button>
                          {openMenu === manager._id && (
                            <div className="absolute right-0 mt-1 w-36 bg-white border border-gray-100 rounded-lg shadow-lg z-10 py-1">
                              <button
                                onClick={() => {
                                  setEditingManager(manager);
                                  setOpenMenu(null);
                                }}
                                className="w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                              >
                                Edit
                              </button>
                              <button
                                onClick={() => {
                                  setForgotManager(manager);
                                  setOpenMenu(null);
                                }}
                                className="w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                              >
                                Forgot Password
                              </button>
                              <button
                                onClick={() => handleToggleStatus(manager._id)}
                                className={`w-full text-left px-3 py-2 text-sm transition-colors ${
                                  manager.status === "active"
                                    ? "text-red-600 hover:bg-red-50"
                                    : "text-green-600 hover:bg-green-50"
                                }`}
                              >
                                {manager.status === "active"
                                  ? "Suspend"
                                  : "Activate"}
                              </button>
                              <button
                                onClick={() => handleDelete(manager._id)}
                                className="w-full text-left px-3 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
                              >
                                Remove
                              </button>
                            </div>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}

                {!fetchManagersLoading && totalItems === 0 && (
                  <tr>
                    <td colSpan={5} className="px-5 py-14 text-center">
                      <div className="flex flex-col items-center gap-2 text-gray-400">
                        <Users className="w-8 h-8 text-gray-200" />
                        <p className="text-sm">No managers found.</p>
                        <Link
                          to="/vendor/managers/add"
                          className="text-xs text-secondary hover:underline"
                        >
                          + Add your first manager
                        </Link>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <Pagination pagination={pagination} onPageChange={setCurrentPage} />
        </div>
      </div>

      {editingManager && (
        <EditManagerModal
          manager={editingManager}
          onClose={() => setEditingManager(null)}
        />
      )}

      {forgotManager && (
        <ForgotManagerPasswordFlow
          manager={forgotManager}
          onClose={() => setForgotManager(null)}
        />
      )}
    </div>
  );
};

export default ManageTeam;
