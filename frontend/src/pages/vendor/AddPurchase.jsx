import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Plus, Trash2, ShoppingBag } from "lucide-react";
import { toast } from "react-toastify";
import { getAllSuppliersRequest } from "../../features/supplier/supplierAPI.js";
import { getProductsRequest } from "../../features/product/productAPI.js";
import { createPurchaseRequest } from "../../features/purchase/purchaseAPI.js";

const emptyItem = () => ({ productId: "", quantity: "", unitCost: "" });

const AddPurchase = () => {
  const navigate = useNavigate();
  const [suppliers, setSuppliers] = useState([]);
  const [products, setProducts] = useState([]);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    supplierId: "",
    purchaseDate: new Date().toISOString().slice(0, 10),
    notes: "",
    items: [emptyItem()],
  });

  useEffect(() => {
    const load = async () => {
      try {
        const [supRes, prodRes] = await Promise.all([
          getAllSuppliersRequest({ page: 1, limit: 100, search: "", status: "active" }),
          getProductsRequest(),
        ]);
        setSuppliers(supRes.suppliers || []);
        setProducts(prodRes.products || []);
      } catch (error) {
        toast.error(error.response?.data?.error || "Failed to load suppliers/products.");
      }
    };
    load();
  }, []);

  const setField = (name, value) => setForm((p) => ({ ...p, [name]: value }));

  const setItem = (index, name, value) => {
    setForm((p) => {
      const items = [...p.items];
      items[index] = { ...items[index], [name]: value };
      // auto-fill unit cost from product purchasePrice when product selected
      if (name === "productId") {
        const prod = products.find((pr) => pr._id === value);
        if (prod && (items[index].unitCost === "" || items[index].unitCost === undefined)) {
          items[index].unitCost = prod.purchasePrice ?? "";
        }
      }
      return { ...p, items };
    });
  };

  const addRow = () => setForm((p) => ({ ...p, items: [...p.items, emptyItem()] }));
  const removeRow = (index) => setForm((p) => ({ ...p, items: p.items.filter((_, i) => i !== index) }));

  const total = form.items.reduce((sum, it) => {
    const q = Number(it.quantity) || 0;
    const c = Number(it.unitCost) || 0;
    return sum + q * c;
  }, 0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.supplierId) return toast.error("Please select a supplier.");
    if (form.items.length === 0) return toast.error("Add at least one item.");

    const cleaned = [];
    const seen = new Set();
    for (const it of form.items) {
      if (!it.productId) return toast.error("Select a product for each row.");
      if (seen.has(it.productId)) return toast.error("Duplicate products are not allowed.");
      seen.add(it.productId);
      const qty = Number(it.quantity);
      const cost = Number(it.unitCost);
      if (!qty || qty < 1) return toast.error("Quantity must be at least 1.");
      if (Number.isNaN(cost) || cost < 0) return toast.error("Unit cost cannot be negative.");
      cleaned.push({ productId: it.productId, quantity: qty, unitCost: cost });
    }

    try {
      setSaving(true);
      const res = await createPurchaseRequest({
        supplierId: form.supplierId,
        items: cleaned,
        notes: form.notes.trim(),
        purchaseDate: form.purchaseDate,
      });
      toast.success(res.message || "Purchase recorded successfully.");
      navigate("/vendor/purchases");
    } catch (error) {
      toast.error(error.response?.data?.error || "Failed to record purchase.");
    } finally {
      setSaving(false);
    }
  };

  const inputClass = "w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm text-primary outline-none focus:border-secondary focus:ring-2 focus:ring-secondary/20 transition-all";
  const labelClass = "block text-sm font-medium text-primary mb-1.5";

  return (
    <div className="space-y-5">
      <Link to="/vendor/purchases" className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-primary transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back to Purchases
      </Link>

      <div>
        <h1 className="text-2xl font-bold text-primary">Record Purchase</h1>
        <p className="text-sm text-gray-500 mt-0.5">Add a bulk purchase from a supplier. Stock will be increased automatically.</p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white border border-gray-100 rounded-xl p-6 space-y-6">
        <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>Supplier <span className="text-red-400">*</span></label>
            <select value={form.supplierId} onChange={(e) => setField("supplierId", e.target.value)} className={`${inputClass} cursor-pointer bg-white text-primary`}>
              <option value="" style={{ color: "#0F172A", backgroundColor: "#ffffff" }}>Select supplier</option>
              {suppliers.map((s) => (
                <option key={s._id} value={s._id} style={{ color: "#0F172A", backgroundColor: "#ffffff" }}>{s.companyName}</option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelClass}>Purchase Date <span className="text-red-400">*</span></label>
            <input type="date" value={form.purchaseDate} onChange={(e) => setField("purchaseDate", e.target.value)} className={inputClass} />
          </div>
        </section>

        <section>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-semibold text-primary">Items</h2>
            <button type="button" onClick={addRow} className="inline-flex items-center gap-1.5 text-sm font-medium text-secondary hover:underline cursor-pointer">
              <Plus className="w-4 h-4" /> Add item
            </button>
          </div>

          <div className="space-y-3">
            {form.items.map((item, index) => (
              <div key={index} className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end p-3 rounded-lg border border-gray-100 bg-gray-50/50">
                <div className="md:col-span-5">
                  <label className="block text-xs font-medium text-gray-500 mb-1">Product *</label>
                  <select value={item.productId} onChange={(e) => setItem(index, "productId", e.target.value)} className={`${inputClass} cursor-pointer bg-white text-primary`}>
                    <option value="" style={{ color: "#0F172A", backgroundColor: "#ffffff" }}>Select product</option>
                    {products.map((p) => (
                      <option key={p._id} value={p._id} style={{ color: "#0F172A", backgroundColor: "#ffffff" }}>{p.name}  &nbsp;-&nbsp; ({p.stock ?? 0} pcs)</option>
                    ))}
                  </select>
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-medium text-gray-500 mb-1">Qty *</label>
                  <input type="number" min="1" value={item.quantity} onChange={(e) => setItem(index, "quantity", e.target.value)} className={`${inputClass} bg-white`} placeholder="0" />
                </div>
                <div className="md:col-span-3">
                  <label className="block text-xs font-medium text-gray-500 mb-1">Unit Cost (Rs) *</label>
                  <input type="number" min="0" step="0.01" value={item.unitCost} onChange={(e) => setItem(index, "unitCost", e.target.value)} className={`${inputClass} bg-white`} placeholder="0.00" />
                </div>
                <div className="md:col-span-2 flex items-center justify-between gap-2">
                  <div className="text-sm text-gray-600">
                    <span className="text-xs text-gray-400 block">Line total</span>
                    <span className="font-semibold text-primary">Rs {( (Number(item.quantity)||0) * (Number(item.unitCost)||0) ).toLocaleString()}</span>
                  </div>
                  <button type="button" onClick={() => removeRow(index)} disabled={form.items.length === 1} className="p-2 rounded-md text-gray-400 hover:text-red-600 hover:bg-red-50 disabled:opacity-40 cursor-pointer">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section>
          <label className={labelClass}>Notes <span className="text-gray-400 font-normal">(optional)</span></label>
          <textarea value={form.notes} onChange={(e) => setField("notes", e.target.value)} rows={3} placeholder="Invoice ref, delivery note, etc." className={`${inputClass} resize-none`} />
        </section>

        <hr className="border-gray-100" />

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <p className="text-sm text-gray-500">Total Spending</p>
            <p className="text-2xl font-bold text-primary">Rs {total.toLocaleString()}</p>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/vendor/purchases" className="px-4 py-2 border border-gray-200 text-sm font-medium text-gray-600 rounded-lg hover:bg-gray-50 transition-colors">Cancel</Link>
            <button type="submit" disabled={saving} className="flex items-center gap-2 px-5 py-2 bg-secondary hover:bg-secondary/90 text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer disabled:opacity-60">
              <ShoppingBag className="w-4 h-4" />
              {saving ? "Saving..." : "Save Purchase"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default AddPurchase;


