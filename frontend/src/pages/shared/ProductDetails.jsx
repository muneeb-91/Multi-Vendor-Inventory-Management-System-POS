import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Info, Warehouse, Truck, Package, Pencil } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import Loader from "../../components/shared/Loader.jsx";
import { getProductByIdRequest } from "../../features/product/productAPI.js";
import { fetchProductByIdSuccess, clearCurrentProduct } from "../../features/product/productSlice.js";
import { formatDate } from "../../utils/formatDate.js";

const ProductDetails = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const { currentProduct: p } = useSelector((state) => state.products);
  const { user } = useSelector((state) => state.auth);
  const base = window.location.pathname.startsWith("/manager") ? "/manager" : "/vendor";
  const canEdit = user?.role === "vendor";

  useEffect(() => {
    const load = async () => {
      try {
        const res = await getProductByIdRequest(id);
        dispatch(fetchProductByIdSuccess(res.product));
      } catch (error) {
        toast.error(error.response?.data?.error || "Failed to load product.");
      }
    };
    load();
    return () => dispatch(clearCurrentProduct());
  }, [id, dispatch]);

  if (!p) return <Loader className="py-16 text-gray-500" />;

  const totalValue = Number(p.stock || 0) * Number(p.purchasePrice || 0);
  const margin = Number(p.sellingPrice || 0) - Number(p.purchasePrice || 0);
  const stockLabel = p.stock === 0 ? "Out of Stock" : p.stock <= 5 ? "Low Stock" : "In Stock";
  const stockStyle = p.stock === 0 ? "bg-red-100 text-red-600" : p.stock <= 5 ? "bg-amber-100 text-amber-700" : "bg-green-100 text-green-700";

  return (
    <div className="space-y-5">
      <Link to={`${base}/products`} className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-primary transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back to Products
      </Link>

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center gap-3 flex-wrap">
          <h1 className="text-2xl font-bold text-primary">{p.name}</h1>
          <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${p.status === "active" ? "bg-green-100 text-green-700 border-green-200" : "bg-gray-100 text-gray-600 border-gray-200"}`}>
            {p.status === "active" ? "Active" : "Inactive"}
          </span>
        </div>
        {canEdit && (
          <Link
            to={`/vendor/products/${p._id}/edit`}
            className="self-start sm:self-auto inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-secondary hover:bg-secondary/90 text-white text-sm font-semibold transition-colors"
          >
            <Pencil className="w-4 h-4" />
            Edit Product
          </Link>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 space-y-5">
          <div className="bg-white border border-gray-100 rounded-xl overflow-hidden">
            <div className="flex items-center gap-2 px-5 py-4 border-b border-gray-100">
              <Info className="w-4 h-4 text-secondary" />
              <h2 className="font-semibold text-primary">Product Information</h2>
            </div>
            <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div><p className="text-xs text-gray-400 uppercase tracking-wide mb-0.5">SKU</p><p className="text-sm font-medium text-primary">{p.sku}</p></div>
              <div><p className="text-xs text-gray-400 uppercase tracking-wide mb-0.5">Category</p><p className="text-sm font-medium text-primary">{p.categoryId?.categoryName || "-"}</p></div>
              <div><p className="text-xs text-gray-400 uppercase tracking-wide mb-0.5">Selling Price</p><p className="text-sm font-medium text-primary">Rs {Number(p.sellingPrice || 0).toLocaleString()}</p></div>
              <div><p className="text-xs text-gray-400 uppercase tracking-wide mb-0.5">Purchase Price</p><p className="text-sm font-medium text-primary">Rs {Number(p.purchasePrice || 0).toLocaleString()}</p></div>
              <div><p className="text-xs text-gray-400 uppercase tracking-wide mb-0.5">Purchase Date</p><p className="text-sm font-medium text-primary">{p.purchaseDate ? formatDate(p.purchaseDate) : "-"}</p></div>
              <div><p className="text-xs text-gray-400 uppercase tracking-wide mb-0.5">Created</p><p className="text-sm font-medium text-primary">{p.createdAt ? formatDate(p.createdAt) : "-"}</p></div>
            </div>
          </div>

          <div className="bg-white border border-gray-100 rounded-xl overflow-hidden">
            <div className="flex items-center gap-2 px-5 py-4 border-b border-gray-100">
              <Warehouse className="w-4 h-4 text-secondary" />
              <h2 className="font-semibold text-primary">Stock Information</h2>
            </div>
            <div className="p-5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-lg bg-indigo-50 flex items-center justify-center">
                  <Package className="w-5 h-5 text-indigo-500" />
                </div>
                <div>
                  <p className="text-xs text-gray-400">Available Stock</p>
                  <p className="text-2xl font-bold text-primary">{p.stock}</p>
                </div>
              </div>
              <span className={`px-3 py-1 rounded-full text-xs font-semibold ${stockStyle}`}>{stockLabel}</span>
            </div>
          </div>
        </div>

        <div className="space-y-5">
          <div className="bg-white border border-gray-100 rounded-xl p-5">
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-3">Total Inventory Value</p>
            <p className="text-3xl font-bold text-primary">Rs {totalValue.toLocaleString()}</p>
            <p className="text-xs text-gray-400 mt-1">Based on {p.stock} units x Rs {Number(p.purchasePrice || 0).toLocaleString()}</p>
          </div>

          <div className="bg-white border border-gray-100 rounded-xl overflow-hidden">
            <div className="flex items-center gap-2 px-5 py-4 border-b border-gray-100">
              <Truck className="w-4 h-4 text-secondary" />
              <h2 className="font-semibold text-primary">Supplier Info</h2>
            </div>
            <div className="p-5 space-y-3">
              <div><p className="text-xs text-gray-400 mb-0.5">Supplier</p><p className="text-sm font-semibold text-primary">{p.supplierId?.companyName || "-"}</p></div>
              <div><p className="text-xs text-gray-400 mb-0.5">Phone</p><p className="text-sm text-primary">{p.supplierId?.phone || "-"}</p></div>
              <div><p className="text-xs text-gray-400 mb-0.5">Email</p><p className="text-sm text-primary break-all">{p.supplierId?.companyEmail || "-"}</p></div>
              <div><p className="text-xs text-gray-400 mb-0.5">Address</p><p className="text-sm text-primary">{p.supplierId?.address || "-"}</p></div>
            </div>
          </div>

          <div className="bg-white border border-gray-100 rounded-xl p-5 space-y-3">
            <h2 className="font-semibold text-primary">Price Summary</h2>
            <hr className="border-gray-100" />
            <div className="flex items-center justify-between text-sm"><span className="text-gray-500">Selling Price</span><span className="font-semibold text-primary">Rs {Number(p.sellingPrice || 0).toLocaleString()}</span></div>
            <div className="flex items-center justify-between text-sm"><span className="text-gray-500">Purchase Price</span><span className="font-semibold text-primary">Rs {Number(p.purchasePrice || 0).toLocaleString()}</span></div>
            <div className="flex items-center justify-between text-sm"><span className="text-gray-500">Gross Margin / unit</span><span className={`font-semibold ${margin >= 0 ? "text-secondary" : "text-red-500"}`}>Rs {margin.toLocaleString()}</span></div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetails;

