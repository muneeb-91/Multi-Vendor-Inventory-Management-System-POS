import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useOutletContext } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import { Eye } from "lucide-react";
import Loader from "../../components/shared/Loader.jsx";
import { formatDate } from "../../utils/formatDate.js";
import { getOrdersRequest, cancelOrderRequest } from "../../features/order/orderAPI.js";
import { fetchOrdersStart, fetchOrdersSuccess, fetchOrdersFailure, cancelOrderStart, cancelOrderSuccess, cancelOrderFailure } from "../../features/order/orderSlice.js";

const fmt = (n) => "Rs " + Number(n || 0).toLocaleString("en-PK", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const OrdersHistory = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const base = location.pathname.startsWith("/manager") ? "/manager" : "/vendor";
  const { orders, fetchOrdersLoading, cancelOrderLoading } = useSelector((state) => state.orders);
  const { globalSearch = "" } = useOutletContext() || {};

  useEffect(() => {
    const load = async () => {
      try {
        dispatch(fetchOrdersStart());
        const res = await getOrdersRequest();
        dispatch(fetchOrdersSuccess(res.orders || []));
      } catch (error) {
        dispatch(fetchOrdersFailure());
        toast.error(error.response?.data?.error || "Failed to load orders.");
      }
    };
    load();
  }, [dispatch]);

  const handleCancel = async (order) => {
    if (order.orderStatus === "cancelled") return;
    if (!window.confirm(`Cancel ${order.orderNumber}? Stock will be restored.`)) return;
    try {
      dispatch(cancelOrderStart());
      const res = await cancelOrderRequest(order._id);
      dispatch(cancelOrderSuccess(res.order));
      toast.success(res.message || "Order cancelled.");
    } catch (error) {
      dispatch(cancelOrderFailure());
      toast.error(error.response?.data?.error || "Failed to cancel order.");
    }
  };

  const q = globalSearch.trim().toLowerCase();
  const filtered = orders.filter((o) => {
    if (!q) return true;
    return [o.orderNumber, o.customerName, o.paymentMethod, o.orderStatus, o.generatedBy?.name]
      .some((v) => String(v || "").toLowerCase().includes(q));
  });

  return (
    <div className="min-h-screen bg-tertiary font-sans text-primary">
      <main className="max-w-7xl mx-auto space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-3xl font-bold mb-2 text-primary tracking-tight">Orders History</h1>
            <p className="text-gray-500 text-sm">Manage and track all transactions.</p>
          </div>
          <Link to={`${base}/create-order`} className="self-start sm:self-auto px-4 py-2.5 bg-secondary hover:bg-secondary/90 text-white rounded-lg text-sm font-semibold transition-colors">
            + Create Order
          </Link>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[820px]">
              <thead>
                <tr className="bg-white border-b border-gray-200">
                  <th className="px-6 py-4 text-sm font-semibold text-gray-600">Order Number</th>
                  <th className="px-6 py-4 text-sm font-semibold text-gray-600">Customer Name</th>
                  <th className="px-6 py-4 text-sm font-semibold text-gray-600">Total Amount</th>
                  <th className="px-6 py-4 text-sm font-semibold text-gray-600">Payment</th>
                  <th className="px-6 py-4 text-sm font-semibold text-gray-600">Status</th>
                  <th className="px-6 py-4 text-sm font-semibold text-gray-600">Created By</th>
                  <th className="px-6 py-4 text-sm font-semibold text-gray-600">Date</th>
                  <th className="px-6 py-4 text-sm font-semibold text-gray-600 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
{filtered.map((order) => (
                  <tr key={order._id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 text-sm font-mono font-medium text-primary">{order.orderNumber}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">{order.customerName}</td>
                    <td className="px-6 py-4 text-sm font-semibold text-primary">{fmt(order.grandTotal)}</td>
                    <td className="px-6 py-4 text-sm text-gray-600 capitalize">{order.paymentMethod}</td>
                    <td className="px-6 py-4 text-sm">
                      <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-semibold border ${order.orderStatus === "completed" ? "bg-green-50 text-green-700 border-green-200" : "bg-red-50 text-red-600 border-red-200"}`}>
                        {order.orderStatus}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">{order.generatedBy?.name || "-"}</td>
                    <td className="px-6 py-4 text-sm text-gray-500">{formatDate(order.createdAt)}</td>
                    <td className="px-6 py-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button onClick={() => navigate(`${base}/order-receipt`, { state: { order } })} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gray-200 text-xs font-medium text-gray-700 hover:bg-gray-50 cursor-pointer">
                          <Eye className="w-3.5 h-3.5" /> View
                        </button>
                        {order.orderStatus !== "cancelled" && (
                          <button disabled={cancelOrderLoading} onClick={() => handleCancel(order)} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-red-200 text-xs font-medium text-red-600 hover:bg-red-50 cursor-pointer disabled:opacity-60">
                            Cancel
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}

                {fetchOrdersLoading && (
                  <tr><td colSpan={8} className="py-8"><Loader className="text-gray-500" /></td></tr>
                )}

                {!fetchOrdersLoading && filtered.length === 0 && (
                  <tr><td colSpan={8} className="px-6 py-14 text-center text-sm text-gray-400">{orders.length === 0 ? "No orders yet. Create your first order." : "No orders match your search."}</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
};

export default OrdersHistory;
