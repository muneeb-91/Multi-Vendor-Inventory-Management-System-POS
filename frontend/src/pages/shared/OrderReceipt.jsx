import { Link, useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft, Printer, CheckCircle, Store } from "lucide-react";
import { useSelector } from "react-redux";
import { formatDate } from "../../utils/formatDate.js";

const fmt = (n) => "Rs " + Number(n || 0).toLocaleString("en-PK", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const OrderReceipt = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const base = location.pathname.startsWith("/manager") ? "/manager" : "/vendor";
  const { user } = useSelector((state) => state.auth);
  const order = location.state?.order;

  if (!order) {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center gap-3 text-center">
        <p className="text-gray-500">No receipt data found. Open a receipt from Orders History.</p>
        <button onClick={() => navigate(`${base}/orders`)} className="px-4 py-2 bg-secondary text-white rounded-lg text-sm font-semibold cursor-pointer">Go to Orders</button>
      </div>
    );
  }

  const isRefunded = order.paymentStatus === "refunded";
  const store = {
    shopName: order.store?.shopName || user?.shopName || "Your Store",
    ownerName: order.store?.ownerName || user?.ownerName || "",
    phone: order.store?.phone || user?.phone || "",
    businessAddress: order.store?.businessAddress || user?.businessAddress || "",
  };
  const handlePrint = () => window.print();

  return (
    <div className="min-h-screen bg-tertiary">
      <div className="print:hidden bg-white border-b border-gray-100 px-6 h-14 flex items-center justify-between sticky top-0 z-10">
        <Link to={`${base}/orders`} className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-primary transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back to Orders
        </Link>
        <button onClick={handlePrint} className="flex items-center gap-2 border border-gray-200 px-4 py-2 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 cursor-pointer transition-colors">
          <Printer className="w-4 h-4" /> Print
        </button>
      </div>

      <div className="py-10 px-4 flex justify-center">
        <div className="bg-white w-full max-w-2xl rounded-2xl shadow-sm border border-gray-100 overflow-hidden print:shadow-none print:border-none print:rounded-none">
          <div className="h-1.5 bg-secondary w-full" />
          <div className="px-10 py-8 space-y-8">
            <div className="text-center border-b border-gray-100 pb-6">
              <div className="flex items-center justify-center gap-2 mb-2">
                <h1 className="text-2xl lg:text-3xl font-black text-primary leading-tight break-word">{store.shopName}</h1>
              </div>
              {(store.ownerName || store.phone || store.businessAddress) && (
                <div className="text-xs text-gray-500 leading-relaxed space-y-0.5">
                  {store.ownerName && <p>Owner: {store.ownerName}</p>}
                  {(store.phone || store.businessAddress) && (
                    <p>{[store.phone, store.businessAddress].filter(Boolean).join(" • ")}</p>
                  )}
                </div>
              )}
              <p className="mt-2 text-[10px] font-bold uppercase tracking-[0.2em] text-secondary">POS Receipt</p>
            </div>

            <div className="flex items-start justify-between gap-6">
              <div className="space-y-1 text-xs text-gray-500">
                <div className="flex gap-2"><span className="text-gray-400 w-16 shrink-0">Invoice</span><span className="font-mono font-semibold text-primary">{order.orderNumber}</span></div>
                <div className="flex gap-2"><span className="text-gray-400 w-16 shrink-0">Date</span><span className="font-medium text-primary">{formatDate(order.createdAt)}</span></div>
                <div className="flex gap-2"><span className="text-gray-400 w-16 shrink-0">Status</span><span className="font-medium text-primary capitalize">{order.orderStatus}</span></div>
              </div>

              <div className="text-right">
                <h2 className="text-xl lg:text-2xl font-black text-primary tracking-tight">RECEIPT</h2>
                <div className="flex items-center justify-end gap-1.5 mt-1">
                  <span className={`inline-flex items-center gap-1.5 lg:px-3 px-2 lg:py-1 py-0.5 rounded-full border text-xs font-semibold ${isRefunded ? "border-amber-200 bg-amber-50 text-amber-700" : "border-secondary/30 bg-green-50 text-secondary"}`}>
                    <CheckCircle className="lg:size-3.5 size-3" /> {isRefunded ? "REFUNDED" : "PAID"}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between gap-6">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-2">Billed To</p>
                <p className="font-bold text-primary text-sm">{order.customerName}</p>
                <p className="mt-1.5 text-xs text-gray-500">Walk-in / recorded customer</p>
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-2">Generated By</p>
                <p className="font-bold text-primary text-sm">{order.generatedBy?.name || "-"}</p>
                <p className="mt-1.5 text-xs text-gray-500 capitalize">{order.generatedBy?.role || "-"}</p>
              </div>
            </div>

            <div>
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100">
                    <th className="text-left text-xs font-semibold text-gray-400 pb-3 uppercase tracking-wide">Item Description</th>
                    <th className="text-right text-xs font-semibold text-gray-400 pb-3 uppercase tracking-wide">SKU</th>
                    <th className="text-right text-xs font-semibold text-gray-400 pb-3 uppercase tracking-wide">Qty</th>
                    <th className="text-right text-xs font-semibold text-gray-400 pb-3 uppercase tracking-wide">Unit Price</th>
                    <th className="text-right text-xs font-semibold text-gray-400 pb-3 uppercase tracking-wide">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {(order.items || []).map((item, i) => (
                    <tr key={i} className="border-b border-gray-50 last:border-0">
                      <td className="py-4 pr-4 text-primary font-medium">{item.productName}</td>
                      <td className="py-4 text-right font-mono text-xs text-gray-400">{item.sku}</td>
                      <td className="py-4 text-right text-gray-600">{item.quantity}</td>
                      <td className="py-4 text-right text-gray-600">{fmt(item.unitPrice)}</td>
                      <td className="py-4 text-right font-semibold text-primary">{fmt(item.total)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex justify-end">
              <div className="w-full max-w-xs space-y-2.5">
                <div className="flex justify-between text-sm text-gray-500"><span>Subtotal</span><span>{fmt(order.subtotal)}</span></div>
                <div className="flex justify-between text-sm text-gray-500"><span>Discount</span><span>-{fmt(order.discount || 0)}</span></div>
                <div className="flex justify-between text-sm text-gray-500"><span>Tax</span><span>{fmt(order.tax || 0)}</span></div>
                <hr className="border-gray-100" />
                <div className="flex justify-between text-base font-bold text-primary pt-1"><span>Grand Total</span><span className="text-lg">{fmt(order.grandTotal)}</span></div>
              </div>
            </div>

            <hr className="border-gray-100" />
            <div className="text-center space-y-1.5">
              <p className="text-xs text-gray-500">Thank you for your business.</p>
              <p className="text-[10px] tracking-wide text-gray-400">
                Powered by <span className="font-bold text-secondary">StockFlow</span>
              </p>
            </div>
          </div>
          <div className="h-1.5 bg-secondary w-full" />
        </div>
      </div>
    </div>
  );
};

export default OrderReceipt;
