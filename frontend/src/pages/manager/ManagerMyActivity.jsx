import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import { ClipboardList, CheckCircle2, XCircle, Eye } from "lucide-react";
import Loader from "../../components/shared/Loader.jsx";
import { formatDate } from "../../utils/formatDate.js";
import { getOrdersRequest } from "../../features/order/orderAPI.js";
import { fetchOrdersStart, fetchOrdersSuccess, fetchOrdersFailure } from "../../features/order/orderSlice.js";

const fmt = (n) => "Rs " + Number(n || 0).toLocaleString("en-PK", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const ManagerMyActivity = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const { orders, fetchOrdersLoading } = useSelector((state) => state.orders);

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

  const today = new Date().toDateString();
  const mine = orders.filter((o) => String(o.generatedBy?.id) === String(user?._id));
  const todayCount = mine.filter((o) => new Date(o.createdAt).toDateString() === today).length;
  const cancelledCount = mine.filter((o) => o.orderStatus === "cancelled").length;

  const cards = [
    { label: "Orders Created", value: mine.length, icon: ClipboardList, iconBg: "bg-indigo-50", iconColor: "text-indigo-500" },
    { label: "Created Today", value: todayCount, icon: CheckCircle2, iconBg: "bg-green-50", iconColor: "text-secondary" },
    { label: "Cancelled", value: cancelledCount, icon: XCircle, iconBg: "bg-red-50", iconColor: "text-red-500" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-primary">My Activity</h1>
        <p className="text-sm text-gray-500 mt-0.5">Orders you have created.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {cards.map(({ label, value, icon: Icon, iconBg, iconColor }) => (
          <div key={label} className="bg-white border border-gray-100 rounded-xl p-5 flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-400 uppercase tracking-wide">{label}</p>
              <p className="text-3xl font-bold text-primary mt-1">{fetchOrdersLoading ? "—" : value}</p>
            </div>
            <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${iconBg}`}>
              <Icon className={`w-5 h-5 ${iconColor}`} />
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white border border-gray-100 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100">
          <h2 className="font-semibold text-primary">Created Orders</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-gray-400 uppercase tracking-wide bg-gray-50 border-b border-gray-100">
                <th className="px-5 py-3 font-medium">Order ID</th>
                <th className="px-5 py-3 font-medium hidden sm:table-cell">Customer</th>
                <th className="px-5 py-3 font-medium hidden md:table-cell">Date</th>
                <th className="px-5 py-3 font-medium text-right">Amount</th>
                <th className="px-5 py-3 font-medium text-right">Status</th>
                <th className="px-5 py-3 font-medium text-right">Receipt</th>
              </tr>
            </thead>
            <tbody>
              {mine.map((o) => (
                <tr key={o._id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                  <td className="px-5 py-3.5 font-mono text-xs text-gray-500">{o.orderNumber}</td>
                  <td className="px-5 py-3.5 font-medium text-primary hidden sm:table-cell">{o.customerName}</td>
                  <td className="px-5 py-3.5 text-gray-500 hidden md:table-cell">{formatDate(o.createdAt)}</td>
                  <td className="px-5 py-3.5 text-right font-semibold text-primary">{fmt(o.grandTotal)}</td>
                  <td className="px-5 py-3.5 text-right">
                    <span className={`px-2.5 py-1 rounded-lg text-xs font-semibold ${o.orderStatus === "cancelled" ? "bg-red-50 text-red-600" : "bg-green-50 text-secondary"}`}>
                      <span className="capitalize">{o.orderStatus}</span>
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <button
                      onClick={() => navigate("/manager/order-receipt", { state: { order: o } })}
                      className="inline-flex items-center gap-1 text-sm text-secondary hover:underline font-medium cursor-pointer"
                    >
                      <Eye className="w-4 h-4" /> View
                    </button>
                  </td>
                </tr>
              ))}
              {fetchOrdersLoading && (<tr><td colSpan={6} className="py-8"><Loader className="text-gray-500" /></td></tr>)}
              {!fetchOrdersLoading && mine.length === 0 && (
                <tr><td colSpan={6} className="px-5 py-12 text-center text-sm text-gray-400">You have not created any orders yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ManagerMyActivity;
