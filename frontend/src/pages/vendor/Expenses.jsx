import { useEffect, useState } from "react";
import {
  Calendar,
  Plus,
  Wallet,
  Home,
  Users,
  Zap,
  Truck,
  Package,
  Wrench,
  Megaphone,
  Receipt,
  MoreHorizontal,
} from "lucide-react";
import { toast } from "react-toastify";
import {
  getExpensesRequest,
  createExpenseRequest,
} from "../../features/expense/expenseAPI.js";
import { formatDate } from "../../utils/formatDate.js";
import Loader from "../../components/shared/Loader.jsx";

const toInputDate = (d) => d.toISOString().slice(0, 10);

const expenseTypes = [
  { value: "general", label: "General", icon: Receipt, color: "text-gray-600", bg: "bg-gray-50" },
  { value: "rent", label: "Rent", icon: Home, color: "text-indigo-600", bg: "bg-indigo-50" },
  { value: "utilities", label: "Utilities", icon: Zap, color: "text-yellow-600", bg: "bg-yellow-50" },
  { value: "salaries", label: "Salaries", icon: Users, color: "text-emerald-600", bg: "bg-emerald-50" },
  { value: "transport", label: "Transport", icon: Truck, color: "text-sky-600", bg: "bg-sky-50" },
  { value: "packaging", label: "Packaging", icon: Package, color: "text-orange-600", bg: "bg-orange-50" },
  { value: "maintenance", label: "Maintenance", icon: Wrench, color: "text-rose-600", bg: "bg-rose-50" },
  { value: "marketing", label: "Marketing", icon: Megaphone, color: "text-violet-600", bg: "bg-violet-50" },
  { value: "others", label: "Others", icon: MoreHorizontal, color: "text-slate-600", bg: "bg-slate-100" },
];

const typeMeta = (type) =>
  expenseTypes.find((t) => t.value === type) || {
    value: type,
    label: type,
    icon: Receipt,
    color: "text-gray-600",
    bg: "bg-gray-50",
  };

const emptyForm = () => ({
  expenseType: "general",
  amount: "",
  date: toInputDate(new Date()),
  note: "",
});

const Expenses = () => {
  const today = new Date();
  const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
  const [startDate, setStartDate] = useState(toInputDate(monthStart));
  const [endDate, setEndDate] = useState(toInputDate(today));
  const [typeFilter, setTypeFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [expenses, setExpenses] = useState([]);
  const [summary, setSummary] = useState({
    count: 0,
    totalAmount: 0,
    byType: { general: 0, rent: 0, utilities: 0, salaries: 0, transport: 0, packaging: 0, maintenance: 0, marketing: 0, others: 0 },
  });
  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    let active = true;
    getExpensesRequest({ startDate, endDate, type: typeFilter })
      .then((res) => {
        if (!active) return;
        setExpenses(res.expenses || []);
        setSummary(res.summary || { count: 0, totalAmount: 0, byType: { general: 0, rent: 0, utilities: 0, salaries: 0, transport: 0, packaging: 0, maintenance: 0, marketing: 0, others: 0 } });
      })
      .catch((error) => {
        if (active) toast.error(error.response?.data?.error || "Failed to load expenses.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [startDate, endDate, typeFilter, reloadKey]);

  const setField = (name, value) => setForm((p) => ({ ...p, [name]: value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.expenseType) return toast.error("Select an expense type.");
    const amount = Number(form.amount);
    if (!form.amount || Number.isNaN(amount) || amount <= 0) {
      return toast.error("Enter a valid expense amount.");
    }
    if (!form.date) return toast.error("Select a date.");

    try {
      setSaving(true);
      const res = await createExpenseRequest({
        expenseType: form.expenseType,
        amount,
        note: form.note.trim(),
        date: form.date,
      });
      toast.success(res.message || "Expense added successfully.");
      setForm(emptyForm());
      setReloadKey((k) => k + 1);
    } catch (error) {
      toast.error(error.response?.data?.error || "Failed to add expense.");
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    "w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm text-primary outline-none focus:border-secondary focus:ring-2 focus:ring-secondary/20 transition-all bg-white";
  const labelClass = "block text-sm font-medium text-primary mb-1.5";

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-primary">Expenses</h1>
        <p className="text-sm text-gray-500 mt-0.5">
          Record rent, salaries, and other business expenses, and review spending by date range.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Add expense form */}
        <div className="lg:col-span-1 bg-white border border-gray-100 rounded-xl p-5 h-fit">
          <div className="flex items-center gap-2 mb-4">
            <Plus className="w-4 h-4 text-secondary" />
            <h2 className="font-semibold text-primary">Add Expense</h2>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className={labelClass}>Expense Type <span className="text-red-400">*</span></label>
              <select value={form.expenseType} onChange={(e) => setField("expenseType", e.target.value)} className={`${inputClass} cursor-pointer`}>
                {expenseTypes.map((t) => (
                  <option key={t.value} value={t.value}>{t.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelClass}>Amount (Rs) <span className="text-red-400">*</span></label>
              <input type="number" min="0" step="0.01" value={form.amount} onChange={(e) => setField("amount", e.target.value)} placeholder="0.00" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Date <span className="text-red-400">*</span></label>
              <input type="date" value={form.date} onChange={(e) => setField("date", e.target.value)} className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Note <span className="text-gray-400 font-normal">(optional)</span></label>
              <textarea value={form.note} onChange={(e) => setField("note", e.target.value)} rows={2} placeholder="Details..." className={`${inputClass} resize-none`} />
            </div>
            <button type="submit" disabled={saving} className="w-full flex items-center justify-center gap-2 px-5 py-2.5 bg-secondary hover:bg-secondary/90 text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer disabled:opacity-60">
              <Wallet className="w-4 h-4" />
              {saving ? "Saving..." : "Add Expense"}
            </button>
          </form>
        </div>

        {/* Summary + list */}
        <div className="lg:col-span-2 space-y-5">
          {/* Date range + type filter */}
          <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-3 bg-white border border-gray-100 rounded-xl p-3">
            <div className="flex flex-col sm:flex-row sm:items-end gap-3">
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">From</label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input type="date" value={startDate} onChange={(e) => { setLoading(true); setStartDate(e.target.value); }} className="pl-9 pr-3 py-2 border border-gray-200 rounded-lg text-sm text-primary outline-none focus:border-secondary" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">To</label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input type="date" value={endDate} onChange={(e) => { setLoading(true); setEndDate(e.target.value); }} className="pl-9 pr-3 py-2 border border-gray-200 rounded-lg text-sm text-primary outline-none focus:border-secondary" />
                </div>
              </div>
            </div>
            <div className="sm:w-56">
              <label className="block text-xs font-medium text-gray-500 mb-1">Filter by type</label>
              <select
                value={typeFilter}
                onChange={(e) => { setLoading(true); setTypeFilter(e.target.value); }}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm text-primary bg-white outline-none focus:border-secondary cursor-pointer"
              >
                <option value="all">All Categories</option>
                {expenseTypes.map((t) => (
                  <option key={t.value} value={t.value}>{t.label}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Summary cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="bg-white border border-gray-100 rounded-xl p-4">
              <p className="text-xs text-gray-400 mb-1">Total Expense</p>
              <p className="text-2xl font-bold text-primary">Rs {Number(summary.totalAmount || 0).toLocaleString()}</p>
              <p className="text-xs text-gray-400 mt-1">
                For selected period{typeFilter !== "all" ? ` (${typeMeta(typeFilter).label})` : ""}
              </p>
            </div>
            <div className="bg-white border border-gray-100 rounded-xl p-4">
              <p className="text-xs text-gray-400 mb-1">Entries</p>
              <p className="text-2xl font-bold text-primary">{summary.count || 0}</p>
              <p className="text-xs text-gray-400 mt-1">Expense records found</p>
            </div>
          </div>

          {/* List */}
          <div className="bg-white border border-gray-100 rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-xs text-gray-400 uppercase tracking-wide bg-gray-50 border-b border-gray-100">
                    <th className="px-5 py-3 font-medium">Date</th>
                    <th className="px-5 py-3 font-medium">Type</th>
                    <th className="px-5 py-3 font-medium hidden md:table-cell">Note</th>
                    <th className="px-5 py-3 font-medium text-right">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {loading && (
                    <tr><td colSpan={4} className="py-6"><Loader className="text-gray-500" /></td></tr>
                  )}
                  {!loading && expenses.map((exp) => {
                    const meta = typeMeta(exp.expenseType);
                    const Icon = meta.icon;
                    return (
                      <tr key={exp._id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                        <td className="px-5 py-4 text-gray-700">{exp.date ? formatDate(exp.date) : "-"}</td>
                        <td className="px-5 py-4">
                          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${meta.bg} ${meta.color}`}>
                            <Icon className="w-3 h-3" /> {meta.label}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-gray-500 hidden md:table-cell">{exp.note || "-"}</td>
                        <td className="px-5 py-4 text-right font-semibold text-primary">Rs {Number(exp.amount || 0).toLocaleString()}</td>
                      </tr>
                    );
                  })}
                  {!loading && expenses.length === 0 && (
                    <tr>
                      <td colSpan={4} className="px-5 py-14 text-center">
                        <div className="flex flex-col items-center gap-2 text-gray-400">
                          <Receipt className="w-8 h-8 text-gray-200" />
                          <p className="text-sm">No expenses recorded for this period.</p>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Expenses;
