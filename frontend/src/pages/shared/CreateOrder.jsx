import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate, useOutletContext } from "react-router-dom";
import { ArrowLeft, Plus, Minus, Trash2, ShoppingBag, Package, CheckCircle } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import { getProductsRequest } from "../../features/product/productAPI.js";
import { createOrderRequest } from "../../features/order/orderAPI.js";
import { createOrderStart, createOrderSuccess, createOrderFailure } from "../../features/order/orderSlice.js";

const fmt = (n) => "Rs " + Number(n || 0).toLocaleString("en-PK", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const CreateOrder = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const base = location.pathname.startsWith("/manager") ? "/manager" : "/vendor";
  const { createOrderLoading } = useSelector((state) => state.orders);

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState("All Items");
  const [search, setSearch] = useState("");
  const { globalSearch = "" } = useOutletContext() || {};
  const [cartItems, setCartItems] = useState([]);
  const [customerName, setCustomerName] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("cash");
  const [paymentDetail, setPaymentDetail] = useState("");
  const [discountType, setDiscountType] = useState("flat");
  const [discountValue, setDiscountValue] = useState("");
  const [taxType, setTaxType] = useState("flat");
  const [taxValue, setTaxValue] = useState("");
  const [createdOrder, setCreatedOrder] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const res = await getProductsRequest();
        setProducts((res.products || []).filter((p) => p.status === "active"));
      } catch (error) {
        toast.error(error.response?.data?.error || "Failed to load products.");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const categories = useMemo(() => ["All Items", ...new Set(products.map((p) => p.categoryId?.categoryName).filter(Boolean))], [products]);

  const visible = products.filter((p) => {
    const matchCat = activeCategory === "All Items" || p.categoryId?.categoryName === activeCategory;
    const q = (search || globalSearch).toLowerCase().trim();
    const matchSearch = !q || p.name?.toLowerCase().includes(q) || p.sku?.toLowerCase().includes(q);
    return matchCat && matchSearch;
  });

  const addToCart = (product) => {
    if (product.stock <= 0) return;
    setCartItems((prev) => {
      const existing = prev.find((i) => i._id === product._id);
      if (existing) {
        if (existing.qty >= product.stock) { toast.error(`Only ${product.stock} in stock.`); return prev; }
        return prev.map((i) => (i._id === product._id ? { ...i, qty: i.qty + 1 } : i));
      }
      return [...prev, { ...product, qty: 1, qtyInput: "1" }];
    });
  };

  const changeQty = (id, delta) => {
    setCartItems((prev) =>
      prev
        .map((i) => {
          if (i._id !== id) return i;
          const next = i.qty + delta;
          if (delta > 0 && next > i.stock) { toast.error(`Only ${i.stock} in stock.`); return i; }
          return { ...i, qty: next, qtyInput: String(next) };
        })
        .filter((i) => i.qty > 0)
    );
  };

  const setItemQty = (id, raw) => {
    if (!/^\d*$/.test(raw)) return;
    setCartItems((prev) =>
      prev.map((i) => {
        if (i._id !== id) return i;
        if (raw === "") return { ...i, qtyInput: "" };
        const parsed = parseInt(raw, 10);
        const next = Math.max(1, Math.min(parsed, i.stock));
        return { ...i, qty: next, qtyInput: raw };
      }),
    );
  };

  const normalizeItemQty = (id) => {
    setCartItems((prev) =>
      prev.map((i) => {
        if (i._id !== id) return i;
        const parsed = parseInt(i.qtyInput, 10);
        if (!Number.isNaN(parsed) && parsed > i.stock) {
          toast.error(`Only ${i.stock} in stock.`);
        }
        return { ...i, qty: i.qty, qtyInput: String(i.qty) };
      }),
    );
  };

  const handlePaymentMethodChange = (method) => {
    setPaymentMethod(method);
    setPaymentDetail("");
  };

  const removeItem = (id) => setCartItems((prev) => prev.filter((i) => i._id !== id));

  const round2 = (n) => Math.round(Number(n || 0) * 100) / 100;
  const subtotal = round2(cartItems.reduce((s, i) => s + Number(i.sellingPrice) * i.qty, 0));
  const rawDiscount = Math.max(0, Number(discountValue) || 0);
  const discountVal = discountType === "percent" ? Math.min(rawDiscount, 100) : rawDiscount;
  const discountAmount = Math.min(
    subtotal,
    round2(discountType === "percent" ? (subtotal * discountVal) / 100 : discountVal),
  );
  const taxable = Math.max(0, round2(subtotal - discountAmount));
  const taxVal = Math.max(0, Number(taxValue) || 0);
  const taxAmount = round2(taxType === "percent" ? (taxable * taxVal) / 100 : taxVal);
  const total = Math.max(0, round2(taxable + taxAmount));
  const totalQty = cartItems.reduce((s, i) => s + i.qty, 0);

  const handleCreateOrder = async () => {
    if (cartItems.length === 0) return;
    try {
      dispatch(createOrderStart());
      const payload = {
        customerName: customerName.trim() || undefined,
        paymentMethod,
        paymentDetail: paymentMethod === "cash" ? "" : paymentDetail.trim(),
        discount: discountAmount,
        discountType,
        discountValue: discountVal,
        tax: taxAmount,
        taxType,
        taxValue: taxVal,
        items: cartItems.map((i) => ({ productId: i._id, quantity: i.qty })),
      };
      const res = await createOrderRequest(payload);
      dispatch(createOrderSuccess(res.order));
      setCreatedOrder(res.order);
      toast.success(res.message || "Order created.");
    } catch (error) {
      dispatch(createOrderFailure());
      toast.error(error.response?.data?.error || "Failed to create order.");
    }
  };

  if (createdOrder) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4 text-center">
        <div className="w-20 h-20 rounded-full bg-green-50 flex items-center justify-center">
          <CheckCircle className="w-10 h-10 text-secondary" />
        </div>
        <h2 className="text-2xl font-bold text-primary">Order Completed!</h2>
        <p className="text-gray-500">Order {createdOrder.orderNumber} created for {createdOrder.customerName}.</p>
        <p className="text-sm text-gray-500">Total: {fmt(createdOrder.grandTotal)}</p>
        <div className="flex gap-3 mt-2">
          <button onClick={() => { setCartItems([]); setCreatedOrder(null); setCustomerName(""); setPaymentMethod("cash"); setPaymentDetail(""); setDiscountType("flat"); setDiscountValue(""); setTaxType("flat"); setTaxValue(""); }} className="px-5 py-2.5 bg-secondary text-white rounded-lg text-sm font-semibold hover:bg-secondary/90 cursor-pointer">
            New Order
          </button>
          <button onClick={() => navigate(`${base}/order-receipt`, { state: { order: createdOrder } })} className="px-5 py-2.5 border border-secondary text-secondary rounded-lg text-sm font-medium hover:bg-secondary/5 cursor-pointer">
            View Receipt
          </button>
          <Link to={`${base}/orders`} className="px-5 py-2.5 border border-gray-200 text-primary rounded-lg text-sm font-medium hover:bg-gray-50">
            View Orders
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <Link to={`${base}/orders`} className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-primary transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back to Orders
      </Link>

      <h1 className="text-2xl font-bold text-primary">Create Order</h1>

      <div className="flex flex-col lg:flex-row gap-5 items-start">
        <div className="flex-1 min-w-0 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <div className="flex items-center gap-2 flex-wrap">
              {categories.map((cat) => (
                <button key={cat} onClick={() => setActiveCategory(cat)} className={`px-3.5 py-1.5 rounded-lg text-sm font-medium cursor-pointer transition-colors whitespace-nowrap ${activeCategory === cat ? "bg-secondary text-white" : "bg-white border border-gray-200 text-gray-600 hover:bg-gray-50"}`}>
                  {cat}
                </button>
              ))}
            </div>
            <div className="relative sm:ml-auto">
              <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
              </svg>
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search products..." className="w-full sm:w-52 pl-9 pr-4 py-1.5 rounded-lg border border-gray-200 text-sm placeholder-gray-400 outline-none focus:border-secondary focus:ring-2 focus:ring-secondary/20 transition-all" />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-3">
            {visible.map((p) => {
              const inCart = cartItems.find((i) => i._id === p._id);
              const outOfStock = p.stock <= 0;
              return (
                <button key={p._id} onClick={() => addToCart(p)} disabled={outOfStock} className={`relative bg-white border rounded-xl p-3 text-left flex flex-col gap-2.5 transition-all group w-full ${outOfStock ? "opacity-50 cursor-not-allowed border-gray-100" : inCart ? "border-secondary ring-2 ring-secondary/20 cursor-pointer shadow-sm" : "border-gray-100 cursor-pointer hover:border-secondary/40 hover:shadow-sm"}`}>
                  {outOfStock && <span className="absolute top-2 left-2 text-[10px] font-bold text-red-500 bg-red-50 px-1.5 py-0.5 rounded-md">OUT OF STOCK</span>}
                  {inCart && !outOfStock && <span className="absolute top-2 right-2 w-5 h-5 bg-secondary rounded-full flex items-center justify-center text-white text-[10px] font-bold z-10">{inCart.qty}</span>}
                  <div className={`w-full rounded-lg flex items-center justify-center py-4 transition-colors ${inCart ? "bg-secondary/10" : "bg-gray-50 group-hover:bg-secondary/5"}`}>
                    <Package className={`w-7 h-7 transition-colors ${inCart ? "text-secondary" : "text-gray-400 group-hover:text-secondary/70"}`} />
                  </div>
                  <div className="w-full overflow-hidden">
                    <p className="text-xs font-semibold text-primary leading-snug line-clamp-2 break-words">{p.name}</p>
                    <p className="text-[10px] font-mono text-gray-400 mt-0.5 truncate">{p.sku}</p>
                    <div className="flex items-center justify-between mt-1.5 gap-2">
                      <p className="text-sm font-bold text-primary">{fmt(p.sellingPrice)}</p>
                      <p className="text-[10px] text-gray-400">{p.stock} left</p>
                    </div>
                  </div>
                </button>
              );
            })}

            {!loading && visible.length === 0 && (
              <div className="col-span-full py-16 text-center text-sm text-gray-400">No products found.</div>
            )}
            {loading && <div className="col-span-full py-16 text-center text-sm text-gray-400">Loading products...</div>}
          </div>
        </div>

        <div className="w-full lg:w-80 shrink-0 bg-white border border-gray-100 rounded-xl flex flex-col sticky top-20">
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
            <h2 className="font-semibold text-primary">Current Order</h2>
            <span className="font-mono text-xs bg-indigo-50 text-indigo-600 px-2 py-1 rounded-md">{totalQty} item(s)</span>
          </div>

          <div className="px-5 pt-4 pb-3 border-b border-gray-100 space-y-2">
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Customer Details</p>
            <input value={customerName} onChange={(e) => setCustomerName(e.target.value)} placeholder="Walk-in Customer (optional)" className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm placeholder-gray-400 outline-none focus:border-secondary focus:ring-2 focus:ring-secondary/20" />
            <select value={paymentMethod} onChange={(e) => handlePaymentMethodChange(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm text-gray-700 outline-none focus:border-secondary focus:ring-2 focus:ring-secondary/20 bg-white">
              <option value="cash">Cash</option>
              <option value="card">Card</option>
              <option value="wallet">Digital Wallet</option>
            </select>
            {paymentMethod !== "cash" && (
              <input
                value={paymentDetail}
                onChange={(e) => setPaymentDetail(e.target.value)}
                maxLength={100}
                placeholder={paymentMethod === "card" ? "Bank / Card name (e.g. UBL, Visa)" : "Wallet name (e.g. Easypaisa, JazzCash)"}
                className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm placeholder-gray-400 outline-none focus:border-secondary focus:ring-2 focus:ring-secondary/20"
              />
            )}
          </div>

          <div className="flex-1 px-5 py-3 space-y-3 overflow-y-auto max-h-56">
            {cartItems.length === 0 ? (
              <div className="flex flex-col items-center gap-2 py-8 text-gray-400">
                <ShoppingBag className="w-8 h-8 text-gray-200" />
                <p className="text-sm">Tap a product to add</p>
              </div>
            ) : (
              cartItems.map((item) => (
                <div key={item._id} className="space-y-2 pb-3 border-b border-gray-50 last:border-0 last:pb-0">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-primary leading-tight truncate">{item.name}</p>
                      <p className="text-xs text-gray-400">{fmt(item.sellingPrice)} / ea</p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="text-sm font-semibold text-primary">{fmt(item.sellingPrice * item.qty)}</span>
                      <button onClick={() => removeItem(item._id)} className="p-1 rounded hover:bg-red-50 text-gray-300 hover:text-red-400 cursor-pointer transition-colors">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button onClick={() => changeQty(item._id, -1)} className="w-7 h-7 rounded-lg border border-gray-200 flex items-center justify-center hover:bg-gray-50 cursor-pointer"><Minus className="w-3 h-3 text-gray-500" /></button>
                    <input
                      type="number"
                      inputMode="numeric"
                      min="1"
                      max={item.stock}
                      value={item.qtyInput ?? String(item.qty)}
                      onChange={(e) => setItemQty(item._id, e.target.value)}
                      onBlur={() => normalizeItemQty(item._id)}
                      className="w-14 h-7 text-center text-sm font-semibold text-primary rounded-lg border border-gray-200 outline-none focus:border-secondary focus:ring-2 focus:ring-secondary/20"
                    />
                    <button onClick={() => changeQty(item._id, 1)} className="w-7 h-7 rounded-lg border border-gray-200 flex items-center justify-center hover:bg-gray-50 cursor-pointer"><Plus className="w-3 h-3 text-gray-500" /></button>
                    <span className="ml-auto text-[10px] text-gray-400">Max {item.stock}</span>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="px-5 py-4 border-t border-gray-100 space-y-2">
            <div className="flex justify-between text-sm text-gray-500"><span>Subtotal ({totalQty} {totalQty === 1 ? "item" : "items"})</span><span>{fmt(subtotal)}</span></div>
            <div className="space-y-1">
              <div className="flex items-center justify-between gap-2 text-sm text-gray-500">
                <span>Discount</span>
                <div className="flex items-center gap-1.5">
                  <select value={discountType} onChange={(e) => setDiscountType(e.target.value)} className="px-1.5 py-1 rounded border border-gray-200 text-xs text-gray-700 outline-none focus:border-secondary bg-white">
                    <option value="flat">Rs</option>
                    <option value="percent">%</option>
                  </select>
                  <input type="number" min="0" max={discountType === "percent" ? 100 : undefined} value={discountValue} onChange={(e) => setDiscountValue(e.target.value)} placeholder="0" className="w-20 px-2 py-1 rounded border border-gray-200 text-right text-sm text-gray-700 outline-none focus:border-secondary" />
                </div>
              </div>
              {discountAmount > 0 && <p className="text-right text-xs text-secondary">Applied: -{fmt(discountAmount)}</p>}
            </div>
            <div className="space-y-1">
              <div className="flex items-center justify-between gap-2 text-sm text-gray-500">
                <span>Tax</span>
                <div className="flex items-center gap-1.5">
                  <select value={taxType} onChange={(e) => setTaxType(e.target.value)} className="px-1.5 py-1 rounded border border-gray-200 text-xs text-gray-700 outline-none focus:border-secondary bg-white">
                    <option value="flat">Rs</option>
                    <option value="percent">%</option>
                  </select>
                  <input type="number" min="0" value={taxValue} onChange={(e) => setTaxValue(e.target.value)} placeholder="0" className="w-20 px-2 py-1 rounded border border-gray-200 text-right text-sm text-gray-700 outline-none focus:border-secondary" />
                </div>
              </div>
              {taxAmount > 0 && <p className="text-right text-xs text-secondary">Applied: +{fmt(taxAmount)}</p>}
            </div>
            <div className="flex justify-between text-base font-bold text-primary pt-2 border-t border-gray-100"><span>Total</span><span className="text-xl">{fmt(total)}</span></div>
          </div>

          <div className="px-5 pb-5">
            <button onClick={handleCreateOrder} disabled={cartItems.length === 0 || createOrderLoading} className={`w-full flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-semibold transition-colors ${cartItems.length > 0 && !createOrderLoading ? "bg-secondary hover:bg-secondary/90 text-white cursor-pointer" : "bg-gray-100 text-gray-400 cursor-not-allowed"}`}>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M17 9V7a5 5 0 0 0-10 0v2M5 9h14l1 12H4L5 9z"/></svg>
              {createOrderLoading ? "Creating..." : "Complete Order"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CreateOrder;
